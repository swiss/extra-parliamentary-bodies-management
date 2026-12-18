import {provideHttpClient, withXhr} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {AbstractControl} from '@angular/forms';
import {MatAutocomplete, MatAutocompleteTrigger, MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatIcon} from '@angular/material/icon';
import {MatSuffix} from '@angular/material/input';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';
import {MatOption, MatSelect} from '@angular/material/select';
import {Router} from '@angular/router';
import {Address} from '@api/Address';
import {ContactPointUpdate} from '@api/ContactPointUpdate';
import {Office} from '@api/Office';
import {TranslatePipe} from '@ngx-translate/core';
import {ObInputClearDirective, ObErrorMessagesDirective, ObUnsavedChangesDirective} from '@oblique/oblique';
import {AddressService} from '@shared/address.service';
import {ErrorService} from '@shared/error-service.service';
import {HelpTooltipComponent} from '@shared/help-tooltip/help-tooltip.component';
import {MasterDataService} from '@shared/master-data.service';
import {MockComponents, MockDirectives, MockPipe} from 'ng-mocks';
import {configureLogicOnlyComponent, formFieldOf} from '../../../../../../tests/component-test-helpers';
import {ContactPointFormComponent} from './contact-point-form.component';

describe('ContactPointFormComponent', () => {
    let component: ContactPointFormComponent;
    let fixture: ComponentFixture<ContactPointFormComponent>;

    const masterDataServiceMock = {
        getOfficeByName: vi.fn(),
        languages: vi.fn(),
        genders: vi.fn(),
    } as unknown as Partial<MasterDataService>;

    const routerMock = {
        navigate: vi.fn(),
    };

    const errorServiceMock = {
        getControlError: vi.fn(),
    };

    beforeEach(() => {
        configureLogicOnlyComponent(ContactPointFormComponent, [
            {provide: MasterDataService, useValue: masterDataServiceMock},
            {provide: Router, useValue: routerMock},
            {provide: ErrorService, useValue: errorServiceMock},
            provideHttpClient(withXhr()),
            provideHttpClientTesting(),
        ]);

        fixture = TestBed.createComponent(ContactPointFormComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set values in controls when setStreet is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400', street: 'Bahnhofstrasse'} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setStreet(selectedEvent);

        expect(component.contactPointForm.controls.street.value).toBe('Bahnhofstrasse');
        expect(component.contactPointForm.controls.zip.value).toBe('5400');
        expect(component.contactPointForm.controls.city.value).toBe('Baden');
    });

    it('should set values in controls when setZipOrCity is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400'} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setZipOrCity(selectedEvent);

        expect(component.contactPointForm.controls.zip.value).toBe('5400');
        expect(component.contactPointForm.controls.city.value).toBe('Baden');
    });

    it('should clean address fields when clear is called', () => {
        component.contactPointForm.controls.street.setValue('ab');
        component.contactPointForm.controls.zip.setValue('cd');
        component.contactPointForm.controls.city.setValue('ef');

        component.clear();

        expect(component.contactPointForm.controls.street.value).toBe(null);
        expect(component.contactPointForm.controls.zip.value).toBe(null);
        expect(component.contactPointForm.controls.city.value).toBe(null);
    });

    it('should set isSecretariat correctly', () => {
        let currentView = 'https://politics.ld.admin.ch/fch/apg/vocabulary/contact-point-type/2';
        component.changeContactPointType(currentView);
        expect(component.isSecretariat).toBe(false);

        currentView = 'https://politics.ld.admin.ch/fch/apg/vocabulary/contact-point-type/1';
        component.changeContactPointType(currentView);
        expect(component.isSecretariat).toBe(true);
    });

    it('should set values in control when setCompanyName is called with valid value', () => {
        const newValue = {description: 'Bundesamt für vieles'} as Office;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setCompanyName(selectedEvent);

        expect(component.contactPointForm.controls.companyName.value).toBe('Bundesamt für vieles');
    });

    it('should reset the form without form events when resetSilently is called', () => {
        component.contactPointForm.controls.companyName.setValue('Altes Amt');
        component.contactPointForm.markAsDirty();
        const valueChangesSpy = vi.fn();
        component.contactPointForm.valueChanges.subscribe(valueChangesSpy);
        component.resetSilently({companyName: 'Neues Amt'} as ContactPointUpdate);

        expect(component.contactPointForm.controls.companyName.value).toBe('Neues Amt');
        expect(component.contactPointForm.dirty).toBe(false);
        expect(valueChangesSpy).not.toHaveBeenCalled();
    });
});

// Parents change the form from outside its own events; the real form fields must show the result.
describe('ContactPointFormComponent rendering', () => {
    let component: ContactPointFormComponent;
    let fixture: ComponentFixture<ContactPointFormComponent>;

    const fieldOf = (control: AbstractControl) => formFieldOf(fixture, control);
    const sectionField = () => fieldOf(component.contactPointForm.controls.section);
    const zipField = () => fieldOf(component.contactPointForm.controls.zip);

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [
                ContactPointFormComponent,
                MockPipe(TranslatePipe),
                MockComponents(
                    MatRadioButton,
                    MatDatepicker,
                    MatDatepickerToggle,
                    MatAutocomplete,
                    MatOption,
                    MatSelect,
                    MatCheckbox,
                    MatIcon,
                    HelpTooltipComponent
                ),
                MockDirectives(
                    MatRadioGroup,
                    MatDatepickerInput,
                    MatAutocompleteTrigger,
                    MatSuffix,
                    ObInputClearDirective,
                    ObUnsavedChangesDirective,
                    ObErrorMessagesDirective
                ),
            ],
            providers: [
                {provide: MasterDataService, useValue: {getOfficeByName: vi.fn(), languages: signal([]), genders: signal([])}},
                {provide: ErrorService, useValue: {getControlError: vi.fn()}},
                {provide: AddressService, useValue: {}},
            ],
        });
        fixture = TestBed.createComponent(ContactPointFormComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should show the values of a silent reset, even when it changes no form state', async () => {
        expect(sectionField().classList).toContain('mat-form-field-hide-placeholder');

        component.resetSilently({...component.contactPointForm.getRawValue(), section: 'Abteilung'} as unknown as ContactPointUpdate);
        await fixture.whenStable();

        expect(sectionField().classList).not.toContain('mat-form-field-hide-placeholder');
    });

    it('should show the restored values when the edit page resets the changed form', async () => {
        component.contactPointForm.controls.section.setValue('Abteilung');
        component.contactPointForm.markAsDirty();
        await fixture.whenStable();
        expect(sectionField().classList).not.toContain('mat-form-field-hide-placeholder');

        component.resetSilently({...component.contactPointForm.getRawValue(), section: null} as unknown as ContactPointUpdate);
        await fixture.whenStable();

        expect(sectionField().classList).toContain('mat-form-field-hide-placeholder');
    });

    it('should show the errors when a parent marks the form as touched', async () => {
        expect(zipField().classList).not.toContain('mat-form-field-invalid');

        component.contactPointForm.markAllAsTouched();
        await fixture.whenStable();

        expect(zipField().classList).toContain('mat-form-field-invalid');
    });
});
