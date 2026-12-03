import {Injectable, OnDestroy} from '@angular/core';
import {ActivatedRouteSnapshot, Router, UrlTree} from '@angular/router';
import {filter, first, Observable, Subject, switchMap, takeUntil} from 'rxjs';
import {map} from 'rxjs/operators';
import {AuthService} from './auth.service';
import {Role} from './Role';

@Injectable({
    providedIn: 'root',
})
export class RoleGuard implements OnDestroy {
    private readonly unsubscribe = new Subject();

    constructor(
        private readonly router: Router,
        private readonly authService: AuthService
    ) {}

    canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
        const allowedRoles = route.data?.allowedRoles as Role[] | undefined;

        // Route guards run in parallel: wait until the AuthGuard has loaded the user data (e.g. after a token refresh)
        return this.authService.userInfo$.pipe(
            filter(userInfo => userInfo.roles !== undefined),
            first(),
            switchMap(() => this.authService.roles$.pipe(first())),
            takeUntil(this.unsubscribe),
            map(roles => {
                const hasAccess = roles.some(r => allowedRoles?.includes(r));

                if (hasAccess) {
                    return true;
                }

                return this.router.createUrlTree(['/unauthorized']);
            })
        );
    }

    ngOnDestroy(): void {
        this.unsubscribe.next(null);
        this.unsubscribe.complete();
    }
}
