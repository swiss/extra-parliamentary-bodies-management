import {Inject, Injectable} from '@angular/core';
import {ActivatedRouteSnapshot, Router, RouterStateSnapshot} from '@angular/router';
import {SESSION_STORAGE} from '@shared/injection.tokens';
import {LoginResponse, OidcSecurityService} from 'angular-auth-oidc-client';
import {catchError, map, Observable, of, switchMap} from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class AuthGuard {
    readonly URL_STORAGE_KEY = 'redirectUrl';

    constructor(
        private readonly router: Router,
        private readonly oidcSecurityService: OidcSecurityService,
        @Inject(SESSION_STORAGE) private readonly sessionStorage: Storage
    ) {}

    canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean> {
        return this.oidcSecurityService.checkAuth().pipe(
            switchMap(auth => {
                if (!auth.isAuthenticated && !auth.accessToken) {
                    if (state.url) {
                        this.sessionStorage.setItem(this.URL_STORAGE_KEY, state.url);
                    }
                    this.oidcSecurityService.authorize();
                    return of(false);
                }

                if (!auth.isAuthenticated) {
                    // the access token expired while the app was not running (e.g. a reload after a break): try the refresh token first
                    return this.oidcSecurityService.forceRefreshSession().pipe(
                        // check again with the new tokens: this publishes the user data (roles), which the refresh does not
                        switchMap(refreshed => (refreshed?.isAuthenticated ? this.oidcSecurityService.checkAuth() : of(refreshed))),
                        catchError(() => of(undefined)),
                        map(refreshed => (refreshed?.isAuthenticated ? this.continueAuthenticated(refreshed) : this.logoffExpiredSession()))
                    );
                }

                return of(this.continueAuthenticated(auth));
            })
        );
    }

    private continueAuthenticated(auth: LoginResponse): boolean {
        if (auth.accessToken) {
            const uri = this.sessionStorage.getItem(this.URL_STORAGE_KEY);
            this.sessionStorage.removeItem(this.URL_STORAGE_KEY);
            if (uri) {
                void this.router.navigateByUrl(uri);
            }
        }
        return true;
    }

    private logoffExpiredSession(): boolean {
        this.oidcSecurityService.logoffAndRevokeTokens().subscribe(() => this.router.navigate(['/logout'], {queryParams: {reason: 'SessionExpired'}}));
        return false;
    }
}
