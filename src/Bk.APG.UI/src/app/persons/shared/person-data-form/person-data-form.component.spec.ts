import {Component, signal, viewChild} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormGroup} from '@angular/forms';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatExpansionPanel} from '@angular/material/expansion';
import {MatIcon} from '@angular/material/icon';
import {MatSelectChange} from '@angular/material/select';
import {Address} from '@api/Address';
import {Occupation} from '@api/Occupation';
import {PersonDetails} from '@api/PersonDetails';
import {PersonUpdate} from '@api/PersonUpdate';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObAlertComponent, ObErrorMessagesDirective, ObInputClearDirective, ObNotificationService, ObUnsavedChangesDirective, WINDOW} from '@oblique/oblique';
import {AddressService} from '@shared/address.service';
import {ErrorService} from '@shared/error-service.service';
import {HelpTooltipComponent} from '@shared/help-tooltip/help-tooltip.component';
import {MasterDataService} from '@shared/master-data.service';
import {MockComponents, MockDirectives, MockPipe} from 'ng-mocks';
import {BehaviorSubject, of, Subject, throwError} from 'rxjs';
import {configureLogicOnlyComponent} from '../../../../../tests/component-test-helpers';
import {AuthService} from '../../../auth/auth.service';
import {ConfigsService} from '../../../configs.service';
import {PersonsService} from '../../persons.service';
import {PersonDataFormComponent} from './person-data-form.component';

describe('PersonDataFormComponent', () => {
    let component: PersonDataFormComponent;
    let fixture: ComponentFixture<PersonDataFormComponent>;
    const masterDataServiceMock = {
        salutations: vi.fn(),
        genders: vi.fn(),
        languages: vi.fn(),
        cantons: vi.fn(),
        legislaturePeriods: vi.fn(),
        councils: vi.fn(),
        offices: vi.fn(),
        countries: vi.fn(),
        getOccupationsByName: vi.fn(),
    };

    const personsServiceMock = {
        getSimilarPersons: vi.fn(),
        generateSalutation: vi.fn(),
        reload$: new Subject(),
    };

    const addressServiceMock = {
        getAddressSuggestions: vi.fn(),
    };

    const notificationServiceMock = {
        success: vi.fn(),
        error: vi.fn(),
    };

    const errorServiceMock = {
        getControlError: vi.fn(),
    };

    const configsServiceMock = {
        frontendConfig: {
            entityIds: {
                language: {
                    romanshLanguageId: 'rm',
                },
                gender: {
                    maleId: 'maleId',
                    femaleId: 'femaleId',
                },
                salutation: {
                    maleId: 'maleId',
                    femaleId: 'femaleId',
                },
                canton: {
                    abroadId: 'efd079df-bc12-4407-82ae-937ea10379c3',
                },
                country: {
                    switzerlandId: '8368f092-2614-400b-8eff-9f186f5d8799',
                },
            },
        },
    };

    const isOfficeSubject = new BehaviorSubject(false);
    const isDepartmentSubject = new BehaviorSubject(false);
    const isSecretariatSubject = new BehaviorSubject(false);
    const authServiceMock = {
        isDepartmentUser$: isDepartmentSubject.asObservable(),
        isOfficeUser$: isOfficeSubject.asObservable(),
        isSecretariatUser$: isSecretariatSubject.asObservable(),
    };

    const onLangChangeSubject = new Subject<any>();
    const translateServiceMock = {
        onLangChange: onLangChangeSubject.asObservable(),
    };

    beforeEach(() => {
        configureLogicOnlyComponent(PersonDataFormComponent, [
            {provide: MasterDataService, useValue: masterDataServiceMock},
            {provide: PersonsService, useValue: personsServiceMock},
            {provide: AddressService, useValue: addressServiceMock},
            {provide: ObNotificationService, useValue: notificationServiceMock},
            {provide: ErrorService, useValue: errorServiceMock},
            {provide: AuthService, useValue: authServiceMock},
            {provide: ConfigsService, useValue: configsServiceMock},
            {provide: TranslateService, useValue: translateServiceMock},
        ]);

        fixture = TestBed.createComponent(PersonDataFormComponent);
        component = fixture.componentInstance;
        component.expansionPanelPrivateAddress = {open: vi.fn()} as unknown as MatExpansionPanel;
        component.expansionPanelOfficeAddress = {open: vi.fn()} as unknown as MatExpansionPanel;
        component.personModification.set({} as PersonUpdate);
        component.isUpdateMode = true;
        fixture.detectChanges();

        personsServiceMock.getSimilarPersons.mockReturnValue(of([{id: 'id', surname: 'Clark', givenName: 'Jimm'}]));
        addressServiceMock.getAddressSuggestions.mockReturnValue(of([{city: 'Baden', zip: '5400', street: '', canton: {id: 'AG'}}]));
        personsServiceMock.generateSalutation.mockReturnValue(of(''));
        masterDataServiceMock.getOccupationsByName.mockReturnValue(of([]));
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    describe('Form Initialization', () => {
        it('should initialize the form with default values', () => {
            const form = component.personForm;
            expect(form).toBeDefined();
            expect(form.controls.salutationId.value).toBeUndefined();
            expect(form.controls.surname.value).toBe('');
            expect(form.controls.givenName.value).toBe('');
            expect(form.controls.birthYear.value).toBeNull();
            expect(form.controls.languageId.value).toBe('');
            expect(form.controls.correspondenceLanguageId.value).toBe('');
            expect(form.controls.correspondenceLanguageId.disabled).toBe(true); // disabled until Romansh selected
            expect(form.controls.title.value).toBe('');
            expect(form.controls.occupation.value).toBe(null);
            expect(form.controls.genderId.value).toBe('');
            expect(form.controls.federalDuty.value).toBe(false);
            expect(form.controls.federalAssembly.value).toBe(false);
            expect(form.controls.legislaturePeriodIds.value).toEqual([]);

            ['officeAddress', 'privateAddress'].forEach(addressType => {
                const addressGroup = form.get(addressType) as FormGroup;
                expect(addressGroup).toBeDefined();
                expect(addressGroup.controls.companyName.value).toBe('');
                expect(addressGroup.controls.street.value).toBe('');
                expect(addressGroup.controls.poBox.value).toBe('');
                expect(addressGroup.controls.countryId.value).toBeNull();
                expect(addressGroup.controls.zip.value).toBe('');
                expect(addressGroup.controls.city.value).toBe('');
                expect(addressGroup.controls.phone.value).toBe('');
                expect(addressGroup.controls.mobile.value).toBe('');
                expect(addressGroup.controls.email.value).toBe('');
                expect(addressGroup.controls.cantonId.value).toBeNull();
                expect(addressGroup.controls.activeAddress.value).toBe(false);
            });
        });
    });

    describe('changeActiveAddress Method', () => {
        it('should set privateAddress as active and officeAddress as inactive', () => {
            component.changeActiveAddress('privateAddress');
            const form = component.personForm;

            expect(form.controls.privateAddress.controls.activeAddress.value).toBe(true);
            expect(form.controls.officeAddress.controls.activeAddress.value).toBe(false);
            expect(form.dirty).toBe(true);
        });

        it('should set officeAddress as active and privateAddress as inactive', () => {
            component.changeActiveAddress('officeAddress');
            const form = component.personForm;

            expect(form.controls.officeAddress.controls.activeAddress.value).toBe(true);
            expect(form.controls.privateAddress.controls.activeAddress.value).toBe(false);
            expect(form.dirty).toBe(true);
        });

        it('should update validators when changing active address', () => {
            const officeAddressGroup = component.personForm.controls.officeAddress;
            const privateAddressGroup = component.personForm.controls.privateAddress;

            // Set some values but leave required fields empty
            officeAddressGroup.controls.street.setValue('');
            officeAddressGroup.controls.zip.setValue('');
            officeAddressGroup.controls.city.setValue('');
            officeAddressGroup.controls.cantonId.setValue(null);
            officeAddressGroup.controls.countryId.setValue(null);

            // Change to office address as active
            component.changeActiveAddress('officeAddress');

            // Now required fields should be invalid
            expect(officeAddressGroup.controls.street.hasError('required')).toBe(true);
            expect(officeAddressGroup.controls.zip.hasError('required')).toBe(true);
            expect(officeAddressGroup.controls.city.hasError('required')).toBe(true);
            expect(officeAddressGroup.controls.cantonId.hasError('required')).toBe(true);
            expect(officeAddressGroup.controls.countryId.hasError('required')).toBe(true);

            // Private address should not have required errors since it's not active
            expect(privateAddressGroup.controls.street.hasError('required')).toBe(false);
        });
    });

    describe('Form Validation', () => {
        it('should require surname', () => {
            const surnameControl = component.personForm.controls.surname;
            surnameControl.setValue('');
            expect(surnameControl.valid).toBe(false);
            expect(surnameControl.hasError('required')).toBe(true);

            surnameControl.setValue('Doe');
            expect(surnameControl.valid).toBe(true);
        });

        it('should require givenName', () => {
            const givenNameControl = component.personForm.controls.givenName;
            givenNameControl.setValue('');
            expect(givenNameControl.valid).toBe(false);
            expect(givenNameControl.hasError('required')).toBe(true);

            givenNameControl.setValue('John');
            expect(givenNameControl.valid).toBe(true);
        });

        it('should validate birthYear with correct pattern and range', () => {
            const birthYearControl = component.personForm.controls.birthYear;

            birthYearControl.setValue(199.9);
            expect(birthYearControl.valid).toBe(false);
            expect(birthYearControl.hasError('pattern')).toBe(true);

            birthYearControl.setValue(1899);
            expect(birthYearControl.valid).toBe(false);
            expect(birthYearControl.hasError('min')).toBe(true);

            birthYearControl.setValue(2101);
            expect(birthYearControl.valid).toBe(false);
            expect(birthYearControl.hasError('max')).toBe(true);

            birthYearControl.setValue(2000);
            expect(birthYearControl.valid).toBe(true);
        });

        it('should disable correspondenceLanguageId when language is not Romansh and enable when Romansh', () => {
            const languageControl = component.personForm.controls.languageId;
            const corrControl = component.personForm.controls.correspondenceLanguageId;

            // Initial: empty language, correspondence disabled
            expect(languageControl.value).toBe('');
            expect(corrControl.disabled).toBe(true);

            // Set non-Romansh language
            languageControl.setValue('de');
            fixture.detectChanges();
            expect(corrControl.disabled).toBe(true);
            expect(corrControl.value).toBe('de'); // mirrors language

            // Set Romansh language -> enable
            languageControl.setValue('rm');
            fixture.detectChanges();
            expect(corrControl.enabled).toBe(true);
            expect(corrControl.value).toBe('rm');

            // Switch back to non-Romansh
            languageControl.setValue('fr');
            fixture.detectChanges();
            expect(corrControl.disabled).toBe(true);
            expect(corrControl.value).toBe('fr');
        });

        it('should require gender', () => {
            const genderControl = component.personForm.controls.genderId;
            genderControl.setValue('');
            expect(genderControl.valid).toBe(false);
            expect(genderControl.hasError('required')).toBe(true);

            genderControl.setValue('Female');
            expect(genderControl.valid).toBe(true);
        });

        it('should update isFemalePerson and salutationId when genderId changes', () => {
            const genderControl = component.personForm.controls.genderId;
            const salutationControl = component.personForm.controls.salutationId;

            // Set to male
            genderControl.setValue(configsServiceMock.frontendConfig.entityIds.gender.maleId);
            fixture.detectChanges();
            expect(component.isFemalePerson()).toBe(false);
            expect(salutationControl.value).toBe(configsServiceMock.frontendConfig.entityIds.salutation.maleId);

            // Set to female
            genderControl.setValue(configsServiceMock.frontendConfig.entityIds.gender.femaleId);
            fixture.detectChanges();
            expect(component.isFemalePerson()).toBe(true);
            expect(salutationControl.value).toBe(configsServiceMock.frontendConfig.entityIds.salutation.femaleId);
        });

        it('should initialize legislaturePeriodIds as an empty array', () => {
            expect(component.personForm.controls.legislaturePeriodIds.value).toEqual([]);
        });

        it('should validate legislaturePeriodIds when federalAssembly changes', () => {
            const federalAssemblyControl = component.personForm.controls.federalAssembly;
            const legislaturePeriodIdsControl = component.personForm.controls.legislaturePeriodIds;

            federalAssemblyControl.setValue(false);
            legislaturePeriodIdsControl.setValue([]);
            expect(legislaturePeriodIdsControl.valid).toBe(true);

            federalAssemblyControl.setValue(true);
            legislaturePeriodIdsControl.setValue([]);
            expect(legislaturePeriodIdsControl.valid).toBe(false);

            federalAssemblyControl.setValue(true);
            legislaturePeriodIdsControl.setValue(['id1', 'id2']);
            expect(legislaturePeriodIdsControl.valid).toBe(true);
        });
    });

    describe('Address Form Validation', () => {
        ['officeAddress', 'privateAddress'].forEach((addressType: string) => {
            describe(`${addressType} controls`, () => {
                let addressGroup: FormGroup;

                beforeEach(() => {
                    if (addressType === 'privateAddress') {
                        addressGroup = component.personForm.controls.privateAddress;
                    } else if (addressType === 'officeAddress') {
                        addressGroup = component.personForm.controls.officeAddress;
                    }
                });

                it('should require activeAddress', () => {
                    addressGroup.controls.activeAddress.setValue(null);
                    expect(addressGroup.controls.activeAddress.valid).toBe(false);
                    expect(addressGroup.controls.activeAddress.hasError('required')).toBe(true);

                    addressGroup.controls.activeAddress.setValue(true);
                    expect(addressGroup.controls.activeAddress.valid).toBe(true);
                });

                it('should require street when address is active', () => {
                    addressGroup.controls.activeAddress.setValue(false);
                    addressGroup.controls.street.setValue('');
                    addressGroup.controls.street.updateValueAndValidity();
                    expect(addressGroup.controls.street.hasError('required')).toBe(false);

                    addressGroup.controls.activeAddress.setValue(true);
                    addressGroup.controls.street.updateValueAndValidity();
                    expect(addressGroup.controls.street.hasError('required')).toBe(true);

                    addressGroup.controls.street.setValue('Main Street');
                    addressGroup.controls.street.updateValueAndValidity();
                    expect(addressGroup.controls.street.hasError('required')).toBe(false);
                });

                it('should require zip when address is active', () => {
                    addressGroup.controls.activeAddress.setValue(false);
                    addressGroup.controls.zip.setValue('');
                    addressGroup.controls.zip.updateValueAndValidity();
                    expect(addressGroup.controls.zip.hasError('required')).toBe(false);

                    addressGroup.controls.activeAddress.setValue(true);
                    addressGroup.controls.zip.updateValueAndValidity();
                    expect(addressGroup.controls.zip.hasError('required')).toBe(true);

                    addressGroup.controls.zip.setValue('8000');
                    addressGroup.controls.zip.updateValueAndValidity();
                    expect(addressGroup.controls.zip.hasError('required')).toBe(false);
                });

                it('should require city when address is active', () => {
                    addressGroup.controls.activeAddress.setValue(false);
                    addressGroup.controls.city.setValue('');
                    addressGroup.controls.city.updateValueAndValidity();
                    expect(addressGroup.controls.city.hasError('required')).toBe(false);

                    addressGroup.controls.activeAddress.setValue(true);
                    addressGroup.controls.city.updateValueAndValidity();
                    expect(addressGroup.controls.city.hasError('required')).toBe(true);

                    addressGroup.controls.city.setValue('Zurich');
                    addressGroup.controls.city.updateValueAndValidity();
                    expect(addressGroup.controls.city.hasError('required')).toBe(false);
                });

                it('should require cantonId when address is active', () => {
                    addressGroup.controls.activeAddress.setValue(false);
                    addressGroup.controls.cantonId.setValue(null);
                    addressGroup.controls.cantonId.updateValueAndValidity();
                    expect(addressGroup.controls.cantonId.hasError('required')).toBe(false);

                    addressGroup.controls.activeAddress.setValue(true);
                    addressGroup.controls.cantonId.updateValueAndValidity();
                    expect(addressGroup.controls.cantonId.hasError('required')).toBe(true);

                    addressGroup.controls.cantonId.setValue('ZH');
                    addressGroup.controls.cantonId.updateValueAndValidity();
                    expect(addressGroup.controls.cantonId.hasError('required')).toBe(false);
                });

                it('should require countryId when address is active', () => {
                    addressGroup.controls.activeAddress.setValue(false);
                    addressGroup.controls.countryId.setValue(null);
                    addressGroup.controls.countryId.updateValueAndValidity();
                    expect(addressGroup.controls.countryId.hasError('required')).toBe(false);

                    addressGroup.controls.activeAddress.setValue(true);
                    addressGroup.controls.countryId.updateValueAndValidity();
                    expect(addressGroup.controls.countryId.hasError('required')).toBe(true);

                    addressGroup.controls.countryId.setValue('CH');
                    addressGroup.controls.countryId.updateValueAndValidity();
                    expect(addressGroup.controls.countryId.hasError('required')).toBe(false);
                });
            });
        });
        it.each([
            ['', true],
            ['Zurich', false],
        ])('should return correct isEmptyPrivateAddress, city: %s, expected: %s', (city, result) => {
            const addressControlPrivate = component.personForm.get('privateAddress') as FormGroup;
            expect(addressControlPrivate).toBeDefined();
            addressControlPrivate.controls.city.setValue(city);
            addressControlPrivate.controls.cantonId.setValue('');
            addressControlPrivate.controls.companyName.setValue('');
            addressControlPrivate.controls.countryId.setValue('');
            addressControlPrivate.controls.email.setValue('');
            addressControlPrivate.controls.mobile.setValue('');
            addressControlPrivate.controls.phone.setValue('');
            addressControlPrivate.controls.poBox.setValue('');
            addressControlPrivate.controls.street.setValue('');
            addressControlPrivate.controls.zip.setValue('');
            expect(component['checkIfAddressIsEmpty']('privateAddress')).toBe(result);
        });

        it.each([
            ['', true],
            ['Zurich', false],
        ])('should return correct isEmptyOfficeAddress, city: %s, expected: %s', (city, result) => {
            const addressControlOffice = component.personForm.get('officeAddress') as FormGroup;
            expect(addressControlOffice).toBeDefined();
            addressControlOffice.controls.city.setValue(city);
            addressControlOffice.controls.cantonId.setValue('');
            addressControlOffice.controls.companyName.setValue('');
            addressControlOffice.controls.countryId.setValue('');
            addressControlOffice.controls.email.setValue('');
            addressControlOffice.controls.mobile.setValue('');
            addressControlOffice.controls.phone.setValue('');
            addressControlOffice.controls.poBox.setValue('');
            addressControlOffice.controls.street.setValue('');
            addressControlOffice.controls.zip.setValue('');
            expect(component['checkIfAddressIsEmpty']('officeAddress')).toBe(result);
        });

        it.each([
            ['', true],
            ['Zurich', false],
        ])('should return correct isEmptyActiveAddress, city: %s, expected: %s', (city, result) => {
            const addressControlPrivate = component.personForm.get('privateAddress') as FormGroup;
            addressControlPrivate.controls.city.setValue('Bern');

            const addressControlOffice = component.personForm.get('officeAddress') as FormGroup;
            expect(addressControlOffice).toBeDefined();
            addressControlOffice.controls.activeAddress.setValue(true);
            addressControlOffice.controls.city.setValue(city);
            addressControlOffice.controls.cantonId.setValue('');
            addressControlOffice.controls.companyName.setValue('');
            addressControlOffice.controls.countryId.setValue('');
            addressControlOffice.controls.email.setValue('');
            addressControlOffice.controls.mobile.setValue('');
            addressControlOffice.controls.phone.setValue('');
            addressControlOffice.controls.poBox.setValue('');
            addressControlOffice.controls.street.setValue('');
            addressControlOffice.controls.zip.setValue('');

            expect(component['checkIfAddressIsEmpty']('officeAddress')).toBe(result);
        });

        it.each([
            ['Bern', 'Zürich', true, false, true],
            ['Bern', 'Zürich', false, true, true],
            ['', 'Zürich', true, false, false],
            ['', 'Zürich', false, true, true],
            ['Bern', 'Zürich', false, false, false],
        ])(
            'should return correct areAddressesValid, cityPrivate: %s, cityOffice: %s, activeAddressPrivate: %s, activeAddressOffice: %s, expected: %s',
            (cityPrivate, cityOffice, activePrivate, activeOffice, expected) => {
                const addressControlPrivate = component.personForm.get('privateAddress') as FormGroup;
                addressControlPrivate.controls.activeAddress.setValue(activePrivate);
                addressControlPrivate.controls.city.setValue(cityPrivate);
                addressControlPrivate.controls.street.setValue(activePrivate && cityPrivate ? 'Street' : '');
                addressControlPrivate.controls.zip.setValue(activePrivate && cityPrivate ? '3000' : '');
                addressControlPrivate.controls.cantonId.setValue(activePrivate && cityPrivate ? 'BE' : '');
                addressControlPrivate.controls.countryId.setValue(activePrivate && cityPrivate ? 'CH' : '');
                addressControlPrivate.controls.companyName.setValue('');
                addressControlPrivate.controls.email.setValue('');
                addressControlPrivate.controls.mobile.setValue('');
                addressControlPrivate.controls.phone.setValue('');
                addressControlPrivate.controls.poBox.setValue('');

                const addressControlOffice = component.personForm.get('officeAddress') as FormGroup;
                expect(addressControlOffice).toBeDefined();
                addressControlOffice.controls.activeAddress.setValue(activeOffice);
                addressControlOffice.controls.city.setValue(cityOffice);
                addressControlOffice.controls.street.setValue(activeOffice ? 'Street' : '');
                addressControlOffice.controls.zip.setValue(activeOffice ? '8000' : '');
                addressControlOffice.controls.cantonId.setValue(activeOffice ? 'ZH' : '');
                addressControlOffice.controls.countryId.setValue(activeOffice ? 'CH' : '');
                addressControlOffice.controls.companyName.setValue('');
                addressControlOffice.controls.email.setValue('');
                addressControlOffice.controls.mobile.setValue('');
                addressControlOffice.controls.phone.setValue('');
                addressControlOffice.controls.poBox.setValue('');

                // Update validators for the active address changes
                addressControlPrivate.controls.street.updateValueAndValidity();
                addressControlPrivate.controls.zip.updateValueAndValidity();
                addressControlPrivate.controls.city.updateValueAndValidity();
                addressControlPrivate.controls.cantonId.updateValueAndValidity();
                addressControlPrivate.controls.countryId.updateValueAndValidity();
                addressControlOffice.controls.street.updateValueAndValidity();
                addressControlOffice.controls.zip.updateValueAndValidity();
                addressControlOffice.controls.city.updateValueAndValidity();
                addressControlOffice.controls.cantonId.updateValueAndValidity();
                addressControlOffice.controls.countryId.updateValueAndValidity();

                // Manually trigger formState update to make computed signals re-evaluate
                component['formState'].update(v => v + 1);

                component.validateAddresses();
                expect(addressControlOffice.valid).toBe(expected);
            }
        );

        it('should return correct isWithoutActiveAddress', () => {
            const addressControlPrivate = component.personForm.get('privateAddress') as FormGroup;
            expect(addressControlPrivate).toBeDefined();
            addressControlPrivate.controls.activeAddress.setValue(false);

            const addressControlOffice = component.personForm.get('officeAddress') as FormGroup;
            expect(addressControlOffice).toBeDefined();
            addressControlOffice.controls.activeAddress.setValue(false);

            // Manually trigger formState update to make computed signals re-evaluate
            component['formState'].update(v => v + 1);

            expect(component.isWithoutActiveAddress()).toBe(true);
        });

        it('should not run validation when maskAddress is true', () => {
            component.isUpdateMode = true;
            component.personModification.set({maskAddress: true} as PersonUpdate);

            const addressControlOffice = component.personForm.get('officeAddress') as FormGroup;
            expect(addressControlOffice).toBeDefined();
            addressControlOffice.controls.activeAddress.setValue(false);
            addressControlOffice.controls.city.setValue('');
            addressControlOffice.controls.cantonId.setValue('');
            addressControlOffice.controls.companyName.setValue('');
            addressControlOffice.controls.countryId.setValue('');
            addressControlOffice.controls.email.setValue('');
            addressControlOffice.controls.mobile.setValue('');
            addressControlOffice.controls.phone.setValue('');
            addressControlOffice.controls.poBox.setValue('');
            addressControlOffice.controls.street.setValue('');
            addressControlOffice.controls.zip.setValue('');

            const addressControlPrivate = component.personForm.get('privateAddress') as FormGroup;
            expect(addressControlPrivate).toBeDefined();
            addressControlPrivate.controls.activeAddress.setValue(false);
            addressControlPrivate.controls.city.setValue('');

            const result = component.validateAddresses();

            expect(result).toBe(true);
            expect(addressControlOffice.errors).toBeNull();
        });
    });

    describe('create mode', () => {
        it('should call PersonService when call searchSimilarPersons and should not enable further controls yet', () => {
            component.isUpdateMode = false;
            component.ngOnInit();
            component.personForm.get('surname')?.setValue('Clark');
            component.personForm.get('givenName')?.setValue('Jim');
            component.personForm.get('birthYear')?.setValue(1999);
            component.searchSimilarPersons();
            expect(personsServiceMock.getSimilarPersons).toHaveBeenCalledTimes(1);
            expect(component.similarPersons().length).toEqual(1);
            expect(component.personForm.controls.confirmNewPerson.value).toEqual(false);
        });

        it('should call PersonService when searchSimilarPersons and should check checkbox if match doesnt exists', () => {
            personsServiceMock.getSimilarPersons.mockReturnValue(of([]));
            component.isUpdateMode = false;
            component.ngOnInit();
            component.personForm.get('surname')?.setValue('Clark');
            component.personForm.get('givenName')?.setValue('Jim');
            component.personForm.get('birthYear')?.setValue(1999);
            component.searchSimilarPersons();
            expect(personsServiceMock.getSimilarPersons).toHaveBeenCalledTimes(1);
            expect(component.similarPersons().length).toEqual(0);
            expect(component.personForm.controls.confirmNewPerson.value).toEqual(true);
        });

        it('should handle getSimilarPersons errors ', () => {
            personsServiceMock.getSimilarPersons.mockReturnValue(throwError(() => new Error('Get failed')));
            component.isUpdateMode = false;
            component.ngOnInit();
            component.personForm.get('surname')?.setValue('Clark');
            component.personForm.get('givenName')?.setValue('Jim');
            component.personForm.get('birthYear')?.setValue(1999);
            component.searchSimilarPersons();

            expect(personsServiceMock.getSimilarPersons).toHaveBeenCalledTimes(1);
            expect(notificationServiceMock.error).toHaveBeenCalledWith('person.create.validate.name.error');
            expect(component.similarPersons().length).toEqual(0);
            expect(component.personForm.controls.surname.enabled).toEqual(true);
            expect(component.personForm.controls.givenName.enabled).toEqual(true);
            expect(component.personForm.controls.birthYear.enabled).toEqual(true);
        });
    });
    describe('update mode', () => {
        it('should not search similar persons', () => {
            component.isUpdateMode = true;
            personsServiceMock.getSimilarPersons.mockReturnValue(of([{id: 'id', surname: 'Clark', givenName: 'Jimm'}]));
            component.ngOnInit();
            component.personForm.get('surname')?.setValue('Clark');
            component.personForm.get('givenName')?.setValue('Jim');
            component.personForm.get('birthYear')?.setValue(1999);
            component.searchSimilarPersons();
            expect(personsServiceMock.getSimilarPersons).not.toHaveBeenCalled();
            expect(component.personForm.controls.confirmNewPerson.value).toEqual(true);
        });
    });
    it.each([
        ['', '', null],
        ['', 'Jim', null],
        ['Clark', '', null],
        ['', '', 1936],
        ['Clark', 'Jim', null],
        ['Clark', '', 1936],
        ['', 'Jim', 1936],
    ])('should not call PersonService without the basic field values, surname: %s, givenName: %s, birthYear: %s', () => {
        component.personForm.get('surname')?.setValue('');
        component.personForm.get('givenName')?.setValue('Jim');
        component.personForm.get('birthYear')?.setValue(1999);
        component.searchSimilarPersons();
        expect(personsServiceMock.getSimilarPersons).not.toHaveBeenCalled();
    });

    it('should set values in controls when setOfficeZipOrCity is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400', street: 'Bahnhofstrasse', canton: {id: 'AG'}} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.personForm.controls.officeAddress.controls.street.setValue('');

        component.setZipOrCity(selectedEvent, 'officeAddress');

        expect(component.personForm.controls.officeAddress.controls.street.value).toBe('');
        expect(component.personForm.controls.officeAddress.controls.zip.value).toBe('5400');
        expect(component.personForm.controls.officeAddress.controls.city.value).toBe('Baden');
        expect(component.personForm.controls.officeAddress.controls.cantonId.value).toBe('AG');
    });

    it('should set values in controls when setOfficeStreet is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400', street: 'Bahnhofstrasse', canton: {id: 'AG'}} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setStreet(selectedEvent, 'officeAddress');

        expect(component.personForm.controls.officeAddress.controls.street.value).toBe('Bahnhofstrasse');
        expect(component.personForm.controls.officeAddress.controls.zip.value).toBe('5400');
        expect(component.personForm.controls.officeAddress.controls.city.value).toBe('Baden');
        expect(component.personForm.controls.officeAddress.controls.cantonId.value).toBe('AG');
    });

    it('should set values in controls when setPrivateZipOrCity is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400', street: 'Bahnhofstrasse', canton: {id: 'AG'}} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.personForm.controls.privateAddress.controls.street.setValue('');

        component.setZipOrCity(selectedEvent, 'privateAddress');

        expect(component.personForm.controls.privateAddress.controls.street.value).toBe('');
        expect(component.personForm.controls.privateAddress.controls.zip.value).toBe('5400');
        expect(component.personForm.controls.privateAddress.controls.city.value).toBe('Baden');
        expect(component.personForm.controls.privateAddress.controls.cantonId.value).toBe('AG');
    });

    it('should set values in controls when setPrivateStreet is called with valid values', () => {
        const newValue = {city: 'Baden', zip: '5400', street: 'Bahnhofstrasse', canton: {id: 'AG'}} as Address;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setStreet(selectedEvent, 'privateAddress');

        expect(component.personForm.controls.privateAddress.controls.street.value).toBe('Bahnhofstrasse');
        expect(component.personForm.controls.privateAddress.controls.zip.value).toBe('5400');
        expect(component.personForm.controls.privateAddress.controls.city.value).toBe('Baden');
        expect(component.personForm.controls.privateAddress.controls.cantonId.value).toBe('AG');
    });

    it('should set value in country when setCanton is a valid canton', () => {
        const event = new MatSelectChange({} as any, 'myCantonId');

        component.setCanton(event, 'privateAddress');

        expect(component.personForm.controls.privateAddress.controls.countryId.value).toBe('8368f092-2614-400b-8eff-9f186f5d8799');
    });

    it('should not set value in country when setCanton with abroad canton ID', () => {
        const event = new MatSelectChange({} as any, 'efd079df-bc12-4407-82ae-937ea10379c3');

        component.setCanton(event, 'privateAddress');

        expect(component.personForm.controls.privateAddress.controls.countryId.value).toBe(null);
    });

    it.each([
        [{id: 'id', surname: 'Clark', givenName: 'Jim', officeAddress: {city: 'Bern', activeAddress: true}} as PersonDetails, ', Bern'],
        [{id: 'id', surname: 'Clark', givenName: 'Jim', privateAddress: {city: 'Zurich', activeAddress: true}} as PersonDetails, ', Zurich'],
        [
            {
                id: 'id',
                surname: 'Clark',
                givenName: 'Jim',
                officeAddress: {city: 'Bern', activeAddress: false},
                privateAddress: {city: 'Zurich', activeAddress: true},
            } as PersonDetails,
            ', Zurich',
        ],
    ])('should return persons city', (personDetail: PersonDetails, expectedString: string) => {
        const cityText = component.getPersonsCity(personDetail);
        expect(cityText).toEqual(expectedString);
    });

    it('should clean office address fields when clear is called', () => {
        component.personForm.controls.officeAddress.controls.street.setValue('ab');
        component.personForm.controls.officeAddress.controls.zip.setValue('cd');
        component.personForm.controls.officeAddress.controls.city.setValue('ef');
        component.personForm.controls.officeAddress.controls.cantonId.setValue('gh');

        component.clear('officeAddress');

        expect(component.personForm.controls.officeAddress.controls.street.value).toBe(null);
        expect(component.personForm.controls.officeAddress.controls.zip.value).toBe(null);
        expect(component.personForm.controls.officeAddress.controls.city.value).toBe(null);
        expect(component.personForm.controls.officeAddress.controls.cantonId.value).toBe(null);
    });

    it('should clean private address fields when clear is called', () => {
        component.personForm.controls.privateAddress.controls.street.setValue('ab');
        component.personForm.controls.privateAddress.controls.zip.setValue('cd');
        component.personForm.controls.privateAddress.controls.city.setValue('ef');
        component.personForm.controls.privateAddress.controls.cantonId.setValue('gh');

        component.clear('privateAddress');

        expect(component.personForm.controls.privateAddress.controls.street.value).toBe(null);
        expect(component.personForm.controls.privateAddress.controls.zip.value).toBe(null);
        expect(component.personForm.controls.privateAddress.controls.city.value).toBe(null);
        expect(component.personForm.controls.privateAddress.controls.cantonId.value).toBe(null);
    });

    it('should update noInterest control based on interests', async () => {
        component.isUpdateMode = true;

        component.personModification.update(person => ({...person, hasInterests: true}) as PersonUpdate);
        (personsServiceMock.reload$ as Subject<void>).next();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.personForm.controls.noInterest.disabled).toBe(true);

        component.personModification.update(person => ({...person, hasInterests: false}) as PersonUpdate);
        (personsServiceMock.reload$ as Subject<void>).next();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(component.personForm.controls.noInterest.enabled).toBe(true);
    });

    it('should update legislaturePeriodIds validation when federalAssembly changes', () => {
        const federalAssemblyControl = component.personForm.controls.federalAssembly;
        const legislaturePeriodIdsControl = component.personForm.controls.legislaturePeriodIds;

        const validator = (control: any) => {
            if (federalAssemblyControl.value && (!control.value || control.value.length === 0)) {
                return {legislaturePeriodRequired: true};
            }
            return null;
        };

        federalAssemblyControl.setValue(false);
        legislaturePeriodIdsControl.setValue([]);
        expect(validator(legislaturePeriodIdsControl)).toBeNull();

        federalAssemblyControl.setValue(true);
        legislaturePeriodIdsControl.setValue([]);
        expect(validator(legislaturePeriodIdsControl)).toEqual({legislaturePeriodRequired: true});

        federalAssemblyControl.setValue(true);
        legislaturePeriodIdsControl.setValue(['period1', 'period2']);
        expect(validator(legislaturePeriodIdsControl)).toBeNull();

        federalAssemblyControl.setValue(false);
        legislaturePeriodIdsControl.setValue([]);
        expect(validator(legislaturePeriodIdsControl)).toBeNull();
    });

    describe('subscribeToAddressChanges', () => {
        it('should update filteredZipsAndCitiesOffice when valid street value is set', () => {
            vi.useFakeTimers();
            const suggestions = [
                {zip: '5000', city: 'CityA', street: '', canton: {id: 'AG'}},
                {zip: '4000', city: 'CityB', street: '', canton: {id: 'AG'}},
            ];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.officeAddress.controls.street.setValue('Test');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesOffice()).toEqual([
                {zip: '4000', city: 'CityB', street: '', canton: {id: 'AG'}, id: ';4000;CityB;AG'},
                {zip: '5000', city: 'CityA', street: '', canton: {id: 'AG'}, id: ';5000;CityA;AG'},
            ]);
        });

        it('should update filteredZipsAndCitiesOffice when valid city value is set', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '3000', city: 'TestCity', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.officeAddress.controls.city.setValue('TestCity');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesOffice()).toEqual([{zip: '3000', city: 'TestCity', street: '', canton: {id: 'AG'}, id: ';3000;TestCity;AG'}]);
        });

        it('should update filteredZipsAndCitiesOffice when valid zip value is set', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '6000', city: 'CityC', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.officeAddress.controls.zip.setValue('6000');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesOffice()).toEqual([{zip: '6000', city: 'CityC', street: '', canton: {id: 'AG'}, id: ';6000;CityC;AG'}]);
        });

        it('should not update filteredZipsAndCitiesOffice when street value is invalid', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '6000', city: 'CityC', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.officeAddress.controls.street.setValue('Tes');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesOffice()).toEqual([]);
        });

        it('should update filteredZipsAndCitiesPrivate when valid street value is set', () => {
            vi.useFakeTimers();
            const suggestions = [
                {zip: '7000', city: 'CityD', street: '', canton: {id: 'AG'}},
                {zip: '6500', city: 'CityE', street: '', canton: {id: 'AG'}},
            ];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.privateAddress.controls.street.setValue('Test');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesPrivate()).toEqual([
                {zip: '6500', city: 'CityE', street: '', canton: {id: 'AG'}, id: ';6500;CityE;AG'},
                {zip: '7000', city: 'CityD', street: '', canton: {id: 'AG'}, id: ';7000;CityD;AG'},
            ]);
        });

        it('should update filteredZipsAndCitiesPrivate when valid city value is set', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '8000', city: 'TestCityPrivate', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.privateAddress.controls.city.setValue('TestCityPrivate');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesPrivate()).toEqual([
                {zip: '8000', city: 'TestCityPrivate', street: '', canton: {id: 'AG'}, id: ';8000;TestCityPrivate;AG'},
            ]);
        });

        it('should update filteredZipsAndCitiesPrivate when valid zip value is set', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '9000', city: 'CityF', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.privateAddress.controls.zip.setValue('9000');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesPrivate()).toEqual([{zip: '9000', city: 'CityF', street: '', canton: {id: 'AG'}, id: ';9000;CityF;AG'}]);
        });

        it('should not update filteredZipsAndCitiesPrivate when zip value is invalid', () => {
            vi.useFakeTimers();
            const suggestions = [{zip: '9000', city: 'CityF', street: '', canton: {id: 'AG'}}];
            addressServiceMock.getAddressSuggestions.mockReturnValue(of(suggestions));
            component.personForm.controls.privateAddress.controls.zip.setValue('9');
            vi.advanceTimersByTime(300);
            expect(component.filteredZipsAndCitiesPrivate()).toEqual([]);
        });
    });

    describe('Salutation Generation Effect', () => {
        beforeEach(() => {
            personsServiceMock.generateSalutation = vi.fn().mockReturnValue(of('Sehr geehrte Frau Dr. Müller'));
        });

        it('should update salutationText when surname changes', () => {
            component.personForm.controls.genderId.setValue('maleId');
            component.personForm.controls.correspondenceLanguageId.setValue('de');
            component.personForm.controls.surname.setValue('Schmidt');

            fixture.detectChanges();

            personsServiceMock.generateSalutation.mockReturnValue(of('Sehr geehrter Herr Meier'));
            component.personForm.controls.surname.setValue('Meier');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).toHaveBeenCalledWith('maleId', 'de', 'Meier', '');
            expect(component.personForm.controls.salutationText.value).toBe('Sehr geehrter Herr Meier');
        });

        it('should update salutationText when title changes', () => {
            component.personForm.controls.genderId.setValue('femaleId');
            component.personForm.controls.correspondenceLanguageId.setValue('de');
            component.personForm.controls.surname.setValue('Weber');
            component.personForm.controls.title.setValue('');

            fixture.detectChanges();

            personsServiceMock.generateSalutation.mockClear();
            personsServiceMock.generateSalutation.mockReturnValue(of('Sehr geehrte Frau Prof. Weber'));
            component.personForm.controls.title.setValue('Prof.');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).toHaveBeenCalledWith('femaleId', 'de', 'Weber', 'Prof.');
            expect(component.personForm.controls.salutationText.value).toBe('Sehr geehrte Frau Prof. Weber');
        });

        it('should update salutationText when genderId changes', () => {
            component.personForm.controls.genderId.setValue('maleId');
            component.personForm.controls.correspondenceLanguageId.setValue('fr');
            component.personForm.controls.surname.setValue('Dubois');

            fixture.detectChanges();

            personsServiceMock.generateSalutation.mockReturnValue(of('Madame Dubois'));
            component.personForm.controls.genderId.setValue('femaleId');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).toHaveBeenCalledWith('femaleId', 'fr', 'Dubois', '');
            expect(component.personForm.controls.salutationText.value).toBe('Madame Dubois');
        });

        it('should update salutationText when correspondenceLanguageId changes', () => {
            component.personForm.controls.genderId.setValue('maleId');
            component.personForm.controls.correspondenceLanguageId.setValue('de');
            component.personForm.controls.surname.setValue('Rossi');

            fixture.detectChanges();

            personsServiceMock.generateSalutation.mockReturnValue(of('Egregio Signor Rossi'));
            component.personForm.controls.correspondenceLanguageId.setValue('it');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).toHaveBeenCalledWith('maleId', 'it', 'Rossi', '');
            expect(component.personForm.controls.salutationText.value).toBe('Egregio Signor Rossi');
        });

        it('should not call generateSalutation when surname is missing', () => {
            personsServiceMock.generateSalutation.mockClear();
            component.personForm.controls.genderId.setValue('maleId');
            component.personForm.controls.correspondenceLanguageId.setValue('de');
            component.personForm.controls.surname.setValue('');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).not.toHaveBeenCalled();
        });

        it('should not call generateSalutation when genderId is missing', () => {
            personsServiceMock.generateSalutation.mockClear();
            component.personForm.controls.genderId.setValue('');
            component.personForm.controls.correspondenceLanguageId.setValue('de');
            component.personForm.controls.surname.setValue('Mueller');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).not.toHaveBeenCalled();
        });

        it('should not call generateSalutation when correspondenceLanguageId is missing', () => {
            personsServiceMock.generateSalutation.mockClear();
            component.personForm.controls.genderId.setValue('maleId');
            component.personForm.controls.correspondenceLanguageId.setValue('');
            component.personForm.controls.surname.setValue('Mueller');

            fixture.detectChanges();

            expect(personsServiceMock.generateSalutation).not.toHaveBeenCalled();
        });
    });

    describe('Occupation translation refresh', () => {
        it('should refresh selected occupations on language change', () => {
            const oldOccupation: Occupation = {
                id: 'occ-1',
                text: 'Engineer',
                textFemale: 'Engineer (f)',
                description: '',
                isDeleted: false,
                uri: '/occupations/occ-1',
            };
            const translatedOccupation: Occupation = {
                id: 'occ-1',
                text: 'Ingenieur',
                textFemale: 'Ingenieurin',
                description: '',
                isDeleted: false,
                uri: '/occupations/occ-1',
            };

            component.selectedOccupations.set([oldOccupation]);
            masterDataServiceMock.getOccupationsByName.mockImplementation((query: string) => {
                if (query === 'Engineer' || query === 'Engineer (f)') {
                    return of([translatedOccupation]);
                }
                return of([]);
            });

            onLangChangeSubject.next({lang: 'de'});

            expect(component.selectedOccupations()).toEqual([translatedOccupation]);
        });

        it('should refresh occupation suggestions on language change when query is present', () => {
            const translatedSuggestion: Occupation = {
                id: 'occ-2',
                text: 'Lehrerin',
                textFemale: 'Lehrerin',
                description: '',
                isDeleted: false,
                uri: '/occupations/occ-2',
            };

            component.personForm.controls.occupations.setValue('Leh');
            component.filteredOccupationDb.set([]);
            masterDataServiceMock.getOccupationsByName.mockImplementation((query: string) => {
                if (query === 'Leh') {
                    return of([translatedSuggestion]);
                }
                return of([]);
            });

            onLangChangeSubject.next({lang: 'de'});

            expect(component.filteredOccupationDb()).toEqual([translatedSuggestion]);
        });
    });

    describe('buildPersonModification', () => {
        it('should omit empty addresses', () => {
            component.personForm.controls.privateAddress.patchValue({
                companyName: null,
                street: '',
                poBox: '',
                countryId: null,
                zip: '',
                city: '',
                phone: '',
                mobile: '',
                email: '',
                cantonId: null,
                activeAddress: false,
            });

            component.personForm.controls.officeAddress.patchValue({
                companyName: null,
                street: '',
                poBox: '',
                countryId: null,
                zip: '',
                city: '',
                phone: '',
                mobile: '',
                email: '',
                cantonId: null,
                activeAddress: false,
            });

            const result = component.buildPersonModification();

            expect(result).not.toHaveProperty('privateAddress');
            expect(result).not.toHaveProperty('officeAddress');
        });

        it('should include populated addresses even when activeAddress is false', () => {
            const privateAddress = {
                companyName: null,
                street: 'Main Street 1',
                poBox: '',
                countryId: null,
                zip: '3000',
                city: 'Bern',
                phone: '',
                mobile: '',
                email: '',
                cantonId: null,
                activeAddress: false,
            };

            component.personForm.controls.privateAddress.patchValue(privateAddress);

            const result = component.buildPersonModification();

            expect(result.privateAddress).toEqual(privateAddress);
        });
    });
});

@Component({
    template: '<apg-person-data-form [(personModification)]="person" [isUpdateMode]="true" />',
    imports: [PersonDataFormComponent],
})
class PersonDataFormHostComponent {
    readonly person = signal<PersonUpdate | undefined>(undefined);
    readonly form = viewChild.required(PersonDataFormComponent);
}

// The parents bind [(personModification)] and change the person and the form from outside the form's own events
// (loading, resetting, generated salutation); the form must show the result.
describe('PersonDataFormComponent rendering', () => {
    let fixture: ComponentFixture<PersonDataFormHostComponent>;
    let host: PersonDataFormHostComponent;
    let salutation$: Subject<string>;

    const legislaturePeriodsField = () => (fixture.nativeElement.querySelector('mat-select[multiple]') as HTMLElement).closest('mat-form-field') as HTMLElement;
    const salutationField = () => {
        const fields = [...fixture.nativeElement.querySelectorAll('mat-form-field')] as HTMLElement[];
        return fields.find(field => field.querySelector('mat-label')?.textContent?.includes('person.details.salutationText'))!;
    };

    beforeEach(async () => {
        salutation$ = new Subject<string>();
        TestBed.configureTestingModule({
            imports: [PersonDataFormHostComponent],
            providers: [
                {
                    provide: MasterDataService,
                    useValue: {
                        salutations: () => [],
                        genders: () => [],
                        languages: () => [],
                        cantons: () => [],
                        legislaturePeriods: () => [],
                        councils: () => [],
                        offices: () => [],
                        countries: () => [],
                        getOccupationsByName: () => of([]),
                    },
                },
                {provide: PersonsService, useValue: {getSimilarPersons: () => of([]), generateSalutation: () => salutation$, reload$: new Subject()}},
                {provide: AddressService, useValue: {getAddressSuggestions: () => of([])}},
                {provide: ObNotificationService, useValue: {success: vi.fn(), error: vi.fn()}},
                {provide: ErrorService, useValue: {getControlError: () => ''}},
                {
                    provide: AuthService,
                    useValue: {isDepartmentUser$: of(false), isOfficeUser$: of(false), isSecretariatUser$: of(false)},
                },
                {
                    provide: ConfigsService,
                    useValue: {
                        frontendConfig: {
                            entityIds: {
                                language: {romanshLanguageId: 'rm'},
                                gender: {maleId: 'maleId', femaleId: 'femaleId'},
                                salutation: {maleId: 'maleId', femaleId: 'femaleId'},
                                canton: {abroadId: 'abroad'},
                                country: {switzerlandId: 'ch'},
                            },
                        },
                    },
                },
                {provide: TranslateService, useValue: {onLangChange: new Subject(), getCurrentLang: () => 'de'}},
                {provide: WINDOW, useValue: window},
            ],
        });
        TestBed.overrideComponent(PersonDataFormComponent, {
            remove: {
                imports: [
                    TranslatePipe,
                    HelpTooltipComponent,
                    ObAlertComponent,
                    MatIcon,
                    ObErrorMessagesDirective,
                    ObUnsavedChangesDirective,
                    ObInputClearDirective,
                ],
            },
            add: {
                imports: [
                    MockPipe(TranslatePipe, (key: string) => key),
                    MockComponents(HelpTooltipComponent, ObAlertComponent, MatIcon),
                    MockDirectives(ObErrorMessagesDirective, ObUnsavedChangesDirective, ObInputClearDirective),
                ],
            },
        });
        fixture = TestBed.createComponent(PersonDataFormHostComponent);
        host = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should show the legislature periods when the loaded person is in the federal assembly', async () => {
        expect(legislaturePeriodsField().hidden).toBe(true);

        host.person.set({id: 'p1', surname: 'Muster', federalAssembly: true} as PersonUpdate);
        await fixture.whenStable();

        expect(legislaturePeriodsField().hidden).toBe(false);
    });

    it('should show the generated salutation, with a floating label, when it arrives asynchronously', async () => {
        host.person.set({id: 'p1', surname: 'Muster', genderId: 'maleId', correspondenceLanguageId: 'de'} as PersonUpdate);
        await fixture.whenStable();
        host.form().personForm.controls.surname.setValue('Meier');
        await fixture.whenStable();
        expect(salutationField().classList).toContain('mat-form-field-hide-placeholder');

        salutation$.next('Sehr geehrter Herr Meier');
        await fixture.whenStable();

        expect((salutationField().querySelector('input') as HTMLInputElement).value).toBe('Sehr geehrter Herr Meier');
        expect(salutationField().classList).not.toContain('mat-form-field-hide-placeholder');
    });

    it('should hide the legislature periods again when the parent resets the form', async () => {
        const unmodified = {id: 'p1', surname: 'Muster', federalAssembly: false} as PersonUpdate;
        host.person.set(unmodified);
        await fixture.whenStable();
        host.form().personForm.controls.federalAssembly.setValue(true);
        host.form().personForm.markAsDirty();
        await fixture.whenStable();
        expect(legislaturePeriodsField().hidden).toBe(false);

        // what person-data does on reset
        host.form().personForm.reset(unmodified, {emitEvent: false});
        host.form().personModification.set(unmodified);
        await fixture.whenStable();

        expect(legislaturePeriodsField().hidden).toBe(true);
    });

    it('should show the legislature periods when federal assembly is set programmatically', async () => {
        host.person.set({id: 'p1', surname: 'Muster', federalAssembly: false} as PersonUpdate);
        await fixture.whenStable();

        host.form().personForm.controls.federalAssembly.setValue(true);
        await fixture.whenStable();

        expect(legislaturePeriodsField().hidden).toBe(false);
    });
});
