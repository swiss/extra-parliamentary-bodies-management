import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ReactiveFormsModule} from '@angular/forms';
import {MatAutocompleteModule, MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {PersonDetails} from '@api/PersonDetails';
import {TranslatePipe} from '@ngx-translate/core';
import {ObErrorMessagesDirective, ObErrorMessagesModule, ObInputClearModule, ObNotificationService} from '@oblique/oblique';
import {MockComponents, MockDirectives, MockModule, MockPipe} from 'ng-mocks';
import {of, throwError} from 'rxjs';
import {Mock} from 'vitest';
import {PersonsService} from '../../../persons/persons.service';
import {PersonSearchComponent} from './person-search.component';

describe('PersonSearchComponent', () => {
    let component: PersonSearchComponent;
    let fixture: ComponentFixture<PersonSearchComponent>;

    const notificationServiceMock: Partial<ObNotificationService> = {
        success: vi.fn(),
        error: vi.fn(),
    };

    const personsServiceMock: Partial<PersonsService> = {
        getPersonsByName: vi.fn(() => of()),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MockPipe(TranslatePipe),
                MockModule(ReactiveFormsModule),
                MockModule(ObErrorMessagesModule),
                MockModule(ObInputClearModule),
                MockComponents(MatFormField),
                MockDirectives(MatInput, MatLabel),
                MockModule(MatAutocompleteModule),
                PersonSearchComponent,
            ],
            providers: [
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: PersonsService, useValue: personsServiceMock},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(PersonSearchComponent);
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

    it('should set person name', () => {
        const newValue = {surname: 'Clark', givenName: 'Jim', birthYear: 1936, id: 'id'} as PersonDetails;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;
        const spy = vi.spyOn(component.updateValidity, 'emit');
        component.setPersonName(selectedEvent);

        expect(component.personSearchForm.controls.name.value).toBe('Jim Clark (1936)');
        expect(component.personSelected()).not.toBeNull();
        expect(component.personSelected()?.id).toBe('id');
        expect(component.personSelected()?.givenName).toBe('Jim');
        expect(component.personSelected()?.surname).toBe('Clark');
        expect(component.personSelected()?.birthYear).toBe(1936);
        expect(component.filteredOptions()).toHaveLength(0);
        expect(spy).toHaveBeenCalled();
    });

    it('should call service', () => {
        vi.useFakeTimers();
        component.personSearchForm.controls.name.setValue('test');
        vi.advanceTimersByTime(500);

        expect(personsServiceMock.getPersonsByName).toHaveBeenCalledWith('test');
    });

    it('should handle error at search', () => {
        vi.useFakeTimers();
        (personsServiceMock.getPersonsByName as Mock).mockReturnValue(throwError(() => new Error('Search failed')));

        component.personSearchForm.controls.name.setValue('test2');
        vi.advanceTimersByTime(500);

        expect(notificationServiceMock.error).toHaveBeenCalledWith('memberships.search.person.error');
    });

    it('should set values in control when setPersonName is called with valid value', () => {
        const newValue = {surname: 'Clark', givenName: 'Jim', birthYear: 1936} as PersonDetails;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setPersonName(selectedEvent);

        expect(component.personSearchForm.controls.name.value).toBe('Jim Clark (1936)');
    });
});

// Parents change the search form directly; the real form field and input must show the resulting error and disabled states.
describe('PersonSearchComponent rendering', () => {
    let component: PersonSearchComponent;
    let fixture: ComponentFixture<PersonSearchComponent>;

    const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const formField = () => fixture.nativeElement.querySelector('mat-form-field') as HTMLElement;

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [PersonSearchComponent, MockPipe(TranslatePipe), MockDirectives(ObErrorMessagesDirective), MockComponents(MatIcon)],
            providers: [
                {provide: ObNotificationService, useValue: {error: vi.fn()}},
                {provide: PersonsService, useValue: {getPersonsByName: vi.fn(() => of())}},
            ],
        });
        fixture = TestBed.createComponent(PersonSearchComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should show the error state of the empty field after markTextBoxAsTouched', async () => {
        expect(formField().classList).not.toContain('mat-form-field-invalid');

        component.markTextBoxAsTouched();
        await fixture.whenStable();

        expect(formField().classList).toContain('mat-form-field-invalid');
    });

    it('should show the disabled state after setTextAndDisable', async () => {
        expect(formField().classList).not.toContain('mat-form-field-disabled');

        component.setTextAndDisable('Jim Clark (1936)');
        await fixture.whenStable();

        expect(formField().classList).toContain('mat-form-field-disabled');
        expect(input().value).toBe('Jim Clark (1936)');
    });
});
