import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormBuilder} from '@angular/forms';
import {Router} from '@angular/router';
import {MasterDataService} from '@shared/master-data.service';
import {SearchStorageService} from '@shared/services/search-storage.service';
import {BehaviorSubject} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {Role} from '../../auth/Role';
import {PersonsFilterComponent} from './persons-filter.component';

describe('PersonFilterComponent', () => {
    let component: PersonsFilterComponent;
    const formBuilder: FormBuilder = new FormBuilder();
    let fixture: ComponentFixture<PersonsFilterComponent>;

    const masterDataServiceMock = {
        languages: vi.fn(),
        cantons: vi.fn(),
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
            imports: [PersonsFilterComponent],
            providers: [
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: Router, useValue: routerMock},
                {provide: AuthService, useValue: authServiceMock},
                {provide: SearchStorageService, useValue: searchStorageServiceMock},
            ],
        }).overrideComponent(PersonsFilterComponent, {
            set: {template: '', imports: []},
        });

        fixture = TestBed.createComponent(PersonsFilterComponent);
        component = fixture.componentInstance;

        fixture.detectChanges();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should be able to create person', () => {
        expect(component.canCreatePerson()).toBe(true);
    });

    it('should filter', () => {
        vi.spyOn(component.filter, 'emit');

        component.form = formBuilder.group({
            freeText: formBuilder.control<string | null>('test'),
            hasActiveMembership: formBuilder.control<boolean[] | null>([true]),
            cantons: formBuilder.control<string[] | null>(['canton1']),
            languages: formBuilder.control<string[] | null>(['lang1']),
        });
        component.applyFilter();

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
        expect(component.filter.emit).toHaveBeenCalledWith({
            freeText: 'test',
            hasActiveMembership: [true],
            cantons: ['canton1'],
            languages: ['lang1'],
        });

        expect(searchStorageServiceMock.setParams).toHaveBeenCalledTimes(1);
        expect(searchStorageServiceMock.setParams).toHaveBeenCalledWith('person-search', {
            freeText: 'test',
            hasActiveMembership: [true],
            cantons: ['canton1'],
            languages: ['lang1'],
        });
    });

    it('should setup filter form', () => {
        const filterForm = component.setupPersonFilterForm();
        expect(filterForm.controls.freeText.value).toBeNull();
        expect(filterForm.controls.languages.value).toBeNull();
        expect(filterForm.controls.cantons.value).toBeNull();
        expect(filterForm.controls.hasActiveMembership.value).toBeNull();
        expect(searchStorageServiceMock.getParams).toHaveBeenCalledTimes(2);
    });

    it('should apply filter after reset', () => {
        vi.spyOn(component.filter, 'emit');

        component.reset();

        expect(component.filter.emit).toHaveBeenCalledTimes(3);
        expect(searchStorageServiceMock.removeParams).toHaveBeenCalledTimes(1);
    });

    it('should navigate to create person', () => {
        component.create();

        expect(routerMock.navigate).toHaveBeenCalledWith(['persons/create']);
    });

    it('should refresh filter', () => {
        vi.useFakeTimers();
        vi.spyOn(component.filter, 'emit');
        component.form.controls.freeText.setValue('freeText');
        vi.advanceTimersByTime(500);

        expect(component.filter.emit).toHaveBeenCalledTimes(1);
    });

    it('should refresh filter for checkboxes', () => {
        vi.spyOn(component.filter, 'emit');
        component.form.controls.hasActiveMembership.setValue([true]);
        component.form.controls.cantons.setValue(['TI']);
        component.form.controls.languages.setValue(['DE']);

        expect(component.filter.emit).toHaveBeenCalledTimes(3);
    });
});
