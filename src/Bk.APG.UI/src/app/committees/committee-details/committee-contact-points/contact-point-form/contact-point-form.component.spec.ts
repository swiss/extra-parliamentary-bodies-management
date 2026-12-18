import {provideHttpClient, withXhr} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {Router} from '@angular/router';
import {Address} from '@api/Address';
import {Office} from '@api/Office';
import {ErrorService} from '@shared/error-service.service';
import {MasterDataService} from '@shared/master-data.service';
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
        TestBed.configureTestingModule({
            imports: [ContactPointFormComponent],
            providers: [
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: Router, useValue: routerMock},
                {provide: ErrorService, useValue: errorServiceMock},
                provideHttpClient(withXhr()),
                provideHttpClientTesting(),
            ],
        }).overrideComponent(ContactPointFormComponent, {
            set: {template: '', imports: []},
        });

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
});
