import {TestBed} from '@angular/core/testing';
import {ActivatedRouteSnapshot, Router, UrlTree} from '@angular/router';
import {BehaviorSubject, firstValueFrom, Observable} from 'rxjs';
import {AuthService} from './auth.service';
import {Role} from './Role';
import {RoleGuard} from './role.guard';
import {UserInfo} from './UserInfo';

describe('RoleGuard', () => {
    let guard: RoleGuard;
    const routeMock = {} as ActivatedRouteSnapshot;
    const routerMock = {
        createUrlTree: vi.fn(),
    };

    const urlTree = {};
    const rolesSubject = new BehaviorSubject([] as Role[]);
    const userInfoSubject = new BehaviorSubject<UserInfo>({roles: []});
    const authServiceMock = {
        roles$: rolesSubject.asObservable(),
        userInfo$: userInfoSubject.asObservable(),
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                {provide: Router, useValue: routerMock},
                {provide: AuthService, useValue: authServiceMock},
            ],
        });
        routeMock.data = {allowedRoles: [Role.Allow, Role.Admin]};
        guard = TestBed.inject(RoleGuard);
        routerMock.createUrlTree.mockReturnValue(urlTree);
    });

    afterEach(() => {
        vi.clearAllMocks();
        userInfoSubject.next({roles: []});
        rolesSubject.next([]);
    });

    it('waits for the user data before checking the roles', () => {
        userInfoSubject.next({});
        const results: (boolean | UrlTree)[] = [];

        guard.canActivate(routeMock).subscribe(result => results.push(result));
        expect(results).toEqual([]);

        rolesSubject.next([Role.Admin]);
        userInfoSubject.next({roles: ['admin']});

        expect(results).toEqual([true]);
        expect(routerMock.createUrlTree).not.toHaveBeenCalled();
    });

    it('should be created', () => {
        expect(guard).toBeTruthy();
    });

    it('reroutes to unauthorized if user doesnt have any role', async () => {
        const resultValue = await firstValueFrom(guard.canActivate(routeMock) as Observable<UrlTree>);

        expect(resultValue).toEqual(urlTree);
        expect(routerMock.createUrlTree).toHaveBeenCalledWith(['/unauthorized']);
    });

    it('doesnt reroute if user is admin', async () => {
        rolesSubject.next([Role.Admin]);

        const resultValue = await firstValueFrom(guard.canActivate(routeMock) as Observable<boolean>);

        expect(resultValue).toEqual(true);
        expect(routerMock.createUrlTree).toHaveBeenCalledTimes(0);
    });

    it('doesnt reroute if user is allow', async () => {
        rolesSubject.next([Role.Allow]);

        const resultValue = await firstValueFrom(guard.canActivate(routeMock) as Observable<boolean>);

        expect(resultValue).toEqual(true);
        expect(routerMock.createUrlTree).toHaveBeenCalledTimes(0);
    });
});
