import {HttpErrorResponse} from '@angular/common/http';
import {TestBed} from '@angular/core/testing';
import {ActivatedRouteSnapshot, Router, UrlTree} from '@angular/router';
import {GeneralElectionCommitteeDetails} from '@api/GeneralElectionCommitteeDetails';
import {firstValueFrom, Observable, of, throwError} from 'rxjs';
import {Mock, Mocked} from 'vitest';
import {GeneralElectionCommitteeDetailsService} from './ge-committee-details/ge-committee-details.service';
import {GeneralElectionCommitteeExistsGuard} from './ge-committee-exists.guard';

describe('GeneralElectionCommitteeExistsGuard', () => {
    let service: Mocked<GeneralElectionCommitteeDetailsService>;
    let router: Mocked<Router>;
    let route: ActivatedRouteSnapshot;

    const runGuard = () => TestBed.runInInjectionContext(() => GeneralElectionCommitteeExistsGuard(route));

    beforeEach(() => {
        const serviceMock = {
            generalElectionCommitteeDetails: vi.fn(),
            committeeDetails: {
                set: vi.fn(),
            },
        };

        const routerMock = {
            navigate: vi.fn(),
            createUrlTree: vi.fn(),
        };

        TestBed.configureTestingModule({
            providers: [
                {provide: GeneralElectionCommitteeDetailsService, useValue: serviceMock},
                {provide: Router, useValue: routerMock},
            ],
        });

        service = TestBed.inject(GeneralElectionCommitteeDetailsService) as Mocked<GeneralElectionCommitteeDetailsService>;
        router = TestBed.inject(Router) as Mocked<Router>;
        route = {
            paramMap: {
                get: vi.fn(),
            },
        } as unknown as ActivatedRouteSnapshot;
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should return true when committee exists', async () => {
        const mockCommittee = {id: '123'} as GeneralElectionCommitteeDetails;
        (route.paramMap.get as Mock).mockReturnValue('123');
        service.generalElectionCommitteeDetails.mockReturnValue(of(mockCommittee));

        const value = await firstValueFrom(runGuard() as Observable<boolean>);

        expect(value).toBe(true);
        expect(service.generalElectionCommitteeDetails).toHaveBeenCalledWith('123');
        expect(service.committeeDetails.set).toHaveBeenCalledWith(mockCommittee);
        expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should set committeeDetails in service when committee exists', async () => {
        const mockCommittee = {id: '123', description: 'Test Committee'} as GeneralElectionCommitteeDetails;
        (route.paramMap.get as Mock).mockReturnValue('123');
        service.generalElectionCommitteeDetails.mockReturnValue(of(mockCommittee));

        await firstValueFrom(runGuard() as Observable<boolean>);

        expect(service.committeeDetails.set).toHaveBeenCalledWith(mockCommittee);
    });

    it('should redirect to committees list when committee does not exist (404)', async () => {
        const error = new HttpErrorResponse({status: 404});
        (route.paramMap.get as Mock).mockReturnValue('123');
        service.generalElectionCommitteeDetails.mockReturnValue(throwError(() => error));

        const value = await firstValueFrom(runGuard() as Observable<boolean>);

        expect(value).toBe(false);
        expect(service.generalElectionCommitteeDetails).toHaveBeenCalledWith('123');
        expect(service.committeeDetails.set).not.toHaveBeenCalled();
        expect(router.navigate).toHaveBeenCalledWith(['/general-election/committees']);
    });

    it('should rethrow error when HTTP error is not 404', async () => {
        const error = new HttpErrorResponse({status: 500});
        (route.paramMap.get as Mock).mockReturnValue('123');
        service.generalElectionCommitteeDetails.mockReturnValue(throwError(() => error));

        await expect(firstValueFrom(runGuard() as Observable<boolean>)).rejects.toMatchObject({status: 500});

        expect(service.generalElectionCommitteeDetails).toHaveBeenCalledWith('123');
        expect(service.committeeDetails.set).not.toHaveBeenCalled();
        expect(router.navigate).not.toHaveBeenCalled();
    });

    it('should redirect to committees list when committeeId is missing', () => {
        (route.paramMap.get as Mock).mockReturnValue(null);
        const mockUrlTree = {} as UrlTree;
        router.createUrlTree.mockReturnValue(mockUrlTree);

        const result = runGuard();

        expect(result).toBe(mockUrlTree);
        expect(router.createUrlTree).toHaveBeenCalledWith(['/general-election/committees']);
        expect(service.generalElectionCommitteeDetails).not.toHaveBeenCalled();
        expect(service.committeeDetails.set).not.toHaveBeenCalled();
    });
});
