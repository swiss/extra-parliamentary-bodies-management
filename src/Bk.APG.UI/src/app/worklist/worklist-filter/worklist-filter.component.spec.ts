import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {Router} from '@angular/router';
import {Office} from '@api/Office';
import {MasterDataService} from '@shared/master-data.service';
import {SearchStorageService} from '@shared/services/search-storage.service';
import {worklistSearchStorageKey} from '@shared/storage-keys';
import {of} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {WorklistFilterComponent} from './worklist-filter.component';

describe('WorklistFilterComponent', () => {
    let component: WorklistFilterComponent;
    let fixture: ComponentFixture<WorklistFilterComponent>;

    const masterDataServiceMock = {
        permittedDepartments: vi.fn(),
        permittedOffices: signal([
            {id: 'off1', departmentId: 'dep1', text: 'Office 1', description: 'Office 1'},
            {id: 'off2', departmentId: 'dep2', text: 'Office 2', description: 'Office 2'},
        ] as Office[]),
        committeeTypes: vi.fn(),
        worklistTaskTypes: signal([
            {id: 'id1', text: 'type1', description: 'desc1', canBeCreatedManually: true},
            {id: 'id2', text: 'type2', description: 'desc2', canBeCreatedManually: false},
        ]),
        worklistTaskStates: signal([
            {id: 'id1', text: 'state1', description: 'desc1'},
            {id: 'id2', text: 'state2', description: 'desc2'},
        ]),
    } as unknown as Partial<MasterDataService>;

    const routerMock = {
        navigate: vi.fn().mockResolvedValue(true),
        routerState: {root: {}},
    };

    const searchStorageServiceMock = {
        getParams: vi.fn(),
        setParams: vi.fn(),
        removeParams: vi.fn(),
    };

    beforeEach(() => {
        vi.useFakeTimers();
        searchStorageServiceMock.getParams.mockReturnValue(undefined);

        TestBed.configureTestingModule({
            imports: [WorklistFilterComponent],
            providers: [
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: AuthService, useValue: {isAdmin$: of(true), isDepartmentUser$: of(false)}},
                {provide: Router, useValue: routerMock},
                {provide: SearchStorageService, useValue: searchStorageServiceMock},
            ],
        }).overrideComponent(WorklistFilterComponent, {
            set: {template: '', imports: []},
        });

        fixture = TestBed.createComponent(WorklistFilterComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        vi.advanceTimersByTime(0);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('hydrates initial filter values from storage on creation', () => {
        searchStorageServiceMock.getParams.mockReturnValue({committee: 'Finance', departments: ['dep1']});

        const hydratedFixture = TestBed.createComponent(WorklistFilterComponent);
        const hydrated = hydratedFixture.componentInstance;
        hydratedFixture.detectChanges();

        expect(hydrated.form.controls.committee.value).toBe('Finance');
        expect(hydrated.form.controls.departments.value).toEqual(['dep1']);
        hydratedFixture.destroy();
    });

    it('filters departmentOffices by selected departments and returns all when none selected', () => {
        expect(component.departmentOffices().map(o => o.id)).toEqual(['off1', 'off2']);

        component.form.controls.departments.setValue(['dep1']);
        fixture.detectChanges();
        expect(component.departmentOffices().map(o => o.id)).toEqual(['off1']);

        component.form.controls.departments.setValue([]);
        fixture.detectChanges();
        expect(component.departmentOffices().map(o => o.id)).toEqual(['off1', 'off2']);
    });

    it('debounces committee text changes by 300ms and persists emitted filter values', () => {
        const emitSpy = vi.spyOn(component.filter, 'emit');
        searchStorageServiceMock.setParams.mockClear();

        component.form.controls.committee.setValue('Commission');
        vi.advanceTimersByTime(299);
        expect(emitSpy).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);
        expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({committee: 'Commission'}));
        expect(searchStorageServiceMock.setParams).toHaveBeenCalledWith(worklistSearchStorageKey, expect.objectContaining({committee: 'Commission'}));
    });

    it('emits immediately on non-committee filter changes', () => {
        const emitSpy = vi.spyOn(component.filter, 'emit');

        component.form.controls.departments.setValue(['dep2']);
        vi.advanceTimersByTime(0);

        expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({departments: ['dep2']}));
    });

    it('clears committee control on clearCommittee', () => {
        component.form.controls.committee.setValue('Energy');

        component.clearCommittee();

        expect(component.form.controls.committee.value).toBeNull();
    });

    it('removes stored params and resets form on reset', () => {
        component.form.controls.committee.setValue('Energy');
        component.form.controls.departments.setValue(['dep1']);

        component.reset();

        expect(searchStorageServiceMock.removeParams).toHaveBeenCalledWith(worklistSearchStorageKey);
        expect(component.form.controls.committee.value).toBeNull();
        expect(component.form.controls.departments.value).toBeNull();
    });

    it('navigates to worklist/create on createTask', () => {
        component.createTask();

        expect(routerMock.navigate).toHaveBeenCalledWith(['worklist/create'], {relativeTo: routerMock.routerState.root});
    });
});
