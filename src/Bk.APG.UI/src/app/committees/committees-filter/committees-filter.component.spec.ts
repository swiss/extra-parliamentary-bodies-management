import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {Office} from '@api/Office';
import {MasterDataService} from '@shared/master-data.service';
import {SearchStorageService} from '@shared/services/search-storage.service';
import {BehaviorSubject} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {Role} from '../../auth/Role';
import {CommitteesFilterComponent} from './committees-filter.component';

describe('CommitteesFilterComponent', () => {
    let component: CommitteesFilterComponent;
    let fixture: ComponentFixture<CommitteesFilterComponent>;

    const masterDataServiceMock = {
        levels: vi.fn(),
        departments: vi.fn(),
        offices: signal([] as Office[]),
        committeeTypes: vi.fn(),
        terms: vi.fn(),
    } as unknown as Partial<MasterDataService>;

    const routerMock = {
        navigate: vi.fn(),
    };

    const roles: Role[] = [Role.Admin];
    const rolesSubject = new BehaviorSubject(roles);

    const authServiceMock = {
        roles$: rolesSubject.asObservable(),
    };

    const searchStorageServiceMock = {
        getParams: vi.fn(),
        setParams: vi.fn(),
        removeParams: vi.fn(),
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [CommitteesFilterComponent],
            providers: [
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: Router, useValue: routerMock},
                {provide: AuthService, useValue: authServiceMock},
                {provide: SearchStorageService, useValue: searchStorageServiceMock},
            ],
        }).overrideComponent(CommitteesFilterComponent, {
            set: {template: '', imports: []},
        });

        vi.useFakeTimers();

        fixture = TestBed.createComponent(CommitteesFilterComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();
    });

    afterEach(() => {
        vi.clearAllMocks();
        vi.useRealTimers();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set canCreate', () => {
        expect(component.canCreate()).toBe(true);
    });

    it('should filter', () => {
        vi.spyOn(component.filter, 'emit');

        component.form.controls.levels.setValue(['foo']);
        vi.advanceTimersByTime(0);

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
        expect(component.filter.emit).toHaveBeenCalledWith({
            freeText: null,
            levels: ['foo'],
            departments: null,
            offices: null,
            committeeTypes: null,
            terms: null,
            isActive: [true],
            isMarketOrientated: null,
            hasSupervisionDuty: null,
        });

        expect(searchStorageServiceMock.setParams).toHaveBeenCalledTimes(1);
        expect(searchStorageServiceMock.setParams).toHaveBeenCalledWith('committee-search', {
            freeText: null,
            levels: ['foo'],
            departments: null,
            offices: null,
            committeeTypes: null,
            terms: null,
            isActive: [true],
            isMarketOrientated: null,
            hasSupervisionDuty: null,
        });
    });

    it('should setup filter form', () => {
        const filterForm = component.form;
        expect(filterForm.controls.freeText.value).toBeNull();
        expect(filterForm.controls.levels.value).toBeNull();
        expect(filterForm.controls.departments.value).toBeNull();
        expect(filterForm.controls.offices.value).toBeNull();
        expect(filterForm.controls.committeeTypes.value).toBeNull();
        expect(filterForm.controls.terms.value).toBeNull();
        expect(filterForm.controls.isActive.value).toStrictEqual([true]);
        expect(filterForm.controls.isMarketOrientated.value).toBeNull();
        expect(filterForm.controls.hasSupervisionDuty.value).toBeNull();
        expect(searchStorageServiceMock.getParams).toHaveBeenCalledTimes(1);
    });

    it('should apply filter after reset', () => {
        vi.spyOn(component.filter, 'emit');

        component.reset();
        vi.advanceTimersByTime(500);

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
        expect(component.form.controls.isActive).toBeTruthy();
        expect(searchStorageServiceMock.removeParams).toHaveBeenCalledTimes(1);
    });

    it('should navigate to create committee', () => {
        component.create();

        expect(routerMock.navigate).toHaveBeenCalledWith(['committees/create']);
    });

    it('should refresh filter for field freeText', () => {
        vi.spyOn(component.filter, 'emit');
        component.form.controls.freeText.setValue('freeText');

        vi.advanceTimersByTime(500);

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
    });

    it('should refresh filter for checkboxes', () => {
        vi.spyOn(component.filter, 'emit');

        component.form.controls.isActive.setValue([true]);
        vi.advanceTimersByTime(0);

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
    });

    describe('selecting departments', () => {
        beforeEach(() => {
            masterDataServiceMock.offices!.set([
                {id: '1', departmentId: '1'},
                {id: '2', departmentId: '1'},
                {id: '3', departmentId: '2'},
                {id: '4', departmentId: '3'},
            ] as Office[]);
        });

        it('should set department offices by selected department', () => {
            component.form.controls.departments.setValue(['1', '3']);

            expect(component.departmentOffices()).toEqual([
                {id: '1', departmentId: '1'},
                {id: '2', departmentId: '1'},
                {id: '4', departmentId: '3'},
            ]);
        });

        it('should return all offices when no departments selected', () => {
            component.form.controls.departments.setValue(null);

            expect(component.departmentOffices()).toEqual([
                {id: '1', departmentId: '1'},
                {id: '2', departmentId: '1'},
                {id: '3', departmentId: '2'},
                {id: '4', departmentId: '3'},
            ]);
        });
    });
});
