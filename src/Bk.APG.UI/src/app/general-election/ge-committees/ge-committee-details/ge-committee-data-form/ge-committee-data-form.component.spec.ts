import {CdkTextareaAutosize} from '@angular/cdk/text-field';
import {ChangeDetectionStrategy, Component, signal, viewChild} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {AbstractControl, FormGroup, Validators} from '@angular/forms';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatSuffix} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {CommitteeType} from '@api/CommitteeType';
import {GeneralElectionCommitteeUpdate} from '@api/GeneralElectionCommitteeUpdate';
import {Level} from '@api/Level';
import {Office} from '@api/Office';
import {TranslatePipe} from '@ngx-translate/core';
import {ObErrorMessagesDirective, ObUnsavedChangesDirective} from '@oblique/oblique';
import {ErrorService} from '@shared/error-service.service';
import {HelpTooltipComponent} from '@shared/help-tooltip/help-tooltip.component';
import {MasterDataService} from '@shared/master-data.service';
import {MembersTooltipContentComponent} from '@shared/members-tooltip-content/members-tooltip-content.component';
import {MockComponents, MockDirectives, MockPipe} from 'ng-mocks';
import {BehaviorSubject} from 'rxjs';
import {MockInstance} from 'vitest';
import {configureLogicOnlyComponent, formFieldOf} from '../../../../../../tests/component-test-helpers';
import {AuthService} from '../../../../auth/auth.service';
import {ConfigsService} from '../../../../configs.service';
import {GeneralElectionCommitteeDataFormComponent} from './ge-committee-data-form.component';

describe('GeneralElectionCommitteeDataFormComponent', () => {
    let component: GeneralElectionCommitteeDataFormComponent;
    let fixture: ComponentFixture<GeneralElectionCommitteeDataFormComponent>;

    const isAdmin$ = new BehaviorSubject<boolean>(false);
    const authServiceMock = {
        isAdmin$: isAdmin$.asObservable(),
    };

    const masterDataServiceMock = {
        levels: signal([{id: '1'}] as Level[]),
        offices: signal([] as Office[]),
        departments: vi.fn(),
        committeeTypes: signal([
            {id: '1', uri: 'www.todo.uri.Behördenkommissionen'},
            {id: '2', uri: 'www.todo.uri.Verwaltungskommissionen'},
            {id: '3', uri: 'www.todo.uri.Leitungsorgane'},
            {id: '4', uri: 'www.todo.uri.Vertretungen des Bundes'},
            {id: '5', uri: 'www.todo.uri.Vertretungen des Bundes in grenzüberschreitenden Gremien'},
        ] as CommitteeType[]),
        legalForms: vi.fn(),
        terms: vi.fn(),
    };

    const errorServiceMock = {
        getControlError: vi.fn(),
    };

    const configsServiceMock = {
        frontendConfig: {
            entityIds: {
                committeeType: {
                    authorityId: 'authorityId',
                    administrationId: 'administrationId',
                    managementId: 'managementId',
                    federalAgenciesId: 'federalAgenciesId',
                    federalAgenciesCrossBorderId: 'federalAgenciesCrossBorderId',
                },
                committeeLevel: {
                    federalCouncilId: 'federalCouncilId',
                },
                termOfOffice: {
                    period4YearsInGeneralElectionId: 'period4YearsInGeneralElectionId',
                },
            },
        },
    };

    beforeEach(() => {
        configureLogicOnlyComponent(GeneralElectionCommitteeDataFormComponent, [
            {provide: MasterDataService, useValue: masterDataServiceMock},
            {provide: ErrorService, useValue: errorServiceMock},
            {provide: AuthService, useValue: authServiceMock},
            {provide: ConfigsService, useValue: configsServiceMock},
        ]);

        fixture = TestBed.createComponent(GeneralElectionCommitteeDataFormComponent);
        component = fixture.componentInstance;
        component.committeeModification.set({} as GeneralElectionCommitteeUpdate);
        fixture.detectChanges();
    });

    afterEach(() => {
        vi.clearAllMocks();
        isAdmin$.next(false);
    });

    it('should create the component', () => {
        expect(component).toBeTruthy();
    });

    it('should set permissions', () => {
        component.committeeModification.set({
            canEditAll: false,
            canEditDepartment: true,
            canEditLegalbase: true,
            id: '1',
            departmentId: '11',
        } as GeneralElectionCommitteeUpdate);
        fixture.detectChanges();
        expect(component.committeeForm.controls.descriptionGerman.disabled).toBe(true);
        expect(component.committeeForm.controls.departmentId.value).toBe('11');
        expect(component.committeeForm.controls.departmentId.disabled).toBe(false);
        expect(component.committeeForm.controls.legalBase.disabled).toBe(false);
        expect(component.canEditAll).toBe(false);
    });

    it('should disable all', () => {
        component.committeeModification.set({
            canEditAll: false,
            canEditDepartment: false,
            canEditLegalbase: false,
            id: '1',
            departmentId: '',
        } as GeneralElectionCommitteeUpdate);

        fixture.detectChanges();

        expect(component.committeeForm.controls.departmentId.value).toBe('');
        expect(component.committeeForm.controls.departmentId.disabled).toBe(true);
        expect(component.committeeForm.controls.legalBase.disabled).toBe(true);
        expect(component.canEditAll).toBe(false);
    });

    it('should enable all', () => {
        component.committeeModification.set({
            canEditAll: true,
            canEditDepartment: true,
            canEditLegalbase: true,
            id: '1',
            departmentId: '11',
        } as GeneralElectionCommitteeUpdate);

        fixture.detectChanges();

        expect(component.committeeForm.controls.departmentId.value).toBe('11');
        expect(component.committeeForm.controls.descriptionGerman.disabled).toBe(false);
        expect(component.committeeForm.controls.departmentId.disabled).toBe(false);
        expect(component.committeeForm.controls.legalBase.disabled).toBe(false);
        expect(component.canEditAll).toBe(true);
    });

    it('should enable begin date when admin', () => {
        isAdmin$.next(true);

        fixture.detectChanges();

        expect(component.committeeForm.controls.beginDate.disabled).toBe(false);
    });

    describe('Form Initialization', () => {
        let form: FormGroup;

        beforeEach(() => {
            form = component.committeeForm;
        });

        it('should initialize the form with default values', () => {
            expect(form).toBeDefined();
            expect(form.controls.descriptionGerman.value).toBe('');
            expect(form.controls.descriptionFrench.value).toBe('');
            expect(form.controls.descriptionItalian.value).toBe('');
            expect(form.controls.descriptionRomansh.value).toBe('');
            expect(form.controls.levelId.value).toBe('');
            expect(form.controls.departmentId.value).toBe('');
            expect(form.controls.officeId.value).toBe('');
            expect(form.controls.committeeTypeId.value).toBe('');
            expect(form.controls.legalFormId.value).toBe(undefined);
            expect(form.controls.oldLegalForm.value).toBe(undefined);
            expect(form.controls.legalBase.value).toBe(undefined);
            expect(form.controls.federalLawEstablishment.value).toBe(null);
            expect(form.controls.supervisionDuty.value).toBe(null);
            expect(form.controls.endDate.value).toBe(undefined);
            expect(form.controls.termOfOfficeId.value).toBe('');
            expect(form.controls.minimalMembers.value).toBe(undefined);
            expect(form.controls.maximalMembers.value).toBe(undefined);
            expect(form.controls.additionalAuthorityMembers.value).toBe(null);
            expect(form.controls.linkAuthorityWebsite.value).toBe(undefined);
        });

        it('should disable certain fields', () => {
            expect(form.controls.oldLegalForm.disabled).toBe(true);
            expect(form.controls.beginDate.disabled).toBe(true);
        });
    });

    describe('Form Validation', () => {
        let form: FormGroup;

        beforeEach(() => {
            form = component.committeeForm;
        });

        it.each([
            'descriptionGerman',
            'descriptionFrench',
            'descriptionItalian',
            'descriptionRomansh',
            'levelId',
            'departmentId',
            'officeId',
            'committeeTypeId',
            'termOfOfficeId',
        ])('should should require %s', controlPath => {
            const control = form.get(controlPath)!;
            expect(control).not.toBeNull();

            control.setValue('');
            expect(control.valid).toBe(false);
            expect(control.hasError('required')).toBe(true);

            control.setValue('foo');
            expect(control.valid).toBe(true);
        });

        it('should validate beginDate and endDate with correct range', () => {
            const beginDate = form.controls.beginDate;
            const endDate = form.controls.endDate;

            beginDate.setValue(new Date('2021-01-01'));
            endDate.setValue(new Date('2020-02-01'));

            expect(endDate.valid).toBe(false);
        });

        it('should validate minimalMembers and maximalMembers with correct range', () => {
            const minimalMembers = form.controls.minimalMembers;
            const maximalMembers = form.controls.maximalMembers;

            minimalMembers.setValue(10);
            maximalMembers.setValue(5);

            expect(maximalMembers.valid).toBe(false);
        });
    });

    describe('Changing department', () => {
        beforeEach(() => {
            masterDataServiceMock.offices.set([
                {id: '1', departmentId: '1'},
                {id: '2', departmentId: '1'},
                {id: '3', departmentId: '2'},
            ] as Office[]);
        });

        it('should set department offices', () => {
            component.committeeForm.controls.departmentId.setValue('1');

            expect(component.departmentOffices()).toEqual([
                {id: '1', departmentId: '1'},
                {id: '2', departmentId: '1'},
            ]);
        });
    });

    describe('Changing committee level', () => {
        it('should add required validators to minimalMembers and maximalMembers if committee level is federal council', () => {
            component.committeeForm.controls.levelId.setValue(configsServiceMock.frontendConfig.entityIds.committeeLevel.federalCouncilId);
            fixture.detectChanges();

            expect(component.committeeForm.controls.minimalMembers.hasValidator(Validators.required)).toBe(true);
            expect(component.committeeForm.controls.maximalMembers.hasValidator(Validators.required)).toBe(true);
        });

        it('should remove required validators from minimalMembers and maximalMembers if committee level is not federal council', () => {
            component.committeeForm.controls.minimalMembers.addValidators(Validators.required);
            component.committeeForm.controls.maximalMembers.addValidators(Validators.required);

            component.committeeForm.controls.levelId.setValue('Foo bar');
            fixture.detectChanges();

            expect(component.committeeForm.controls.minimalMembers.hasValidator(Validators.required)).toBe(false);
            expect(component.committeeForm.controls.maximalMembers.hasValidator(Validators.required)).toBe(false);
        });
    });

    describe('Changing committee type', () => {
        let updateValidityForFormSpy: MockInstance;

        beforeEach(() => {
            component.canEditAll = true;

            vi.spyOn(component.isExtraParliamentaryCommmission, 'emit');

            updateValidityForFormSpy = vi.spyOn(component, 'updateValidityForForm' as never);
        });

        describe('Authority Committee (Behördenkommissionen)', () => {
            beforeEach(() => {
                component.committeeForm.controls.committeeTypeId.setValue(configsServiceMock.frontendConfig.entityIds.committeeType.authorityId);
                fixture.detectChanges();
            });

            it('should emit extraParliamentaryCommission as true', () => {
                expect(component.isExtraParliamentaryCommmission.emit).toHaveBeenCalledWith(true);
            });

            it('should set levelId to federalCouncilId and disable it', () => {
                expect(component.committeeForm.controls.levelId.value).toBe(configsServiceMock.frontendConfig.entityIds.committeeLevel.federalCouncilId);
                expect(component.committeeForm.controls.levelId.disabled).toBe(true);
            });

            it('should enable marketOrientated when canEditAll is true', () => {
                expect(component.committeeForm.controls.marketOrientated.enabled).toBe(true);
            });

            it('should set federalInstitution to null and disable it', () => {
                expect(component.committeeForm.controls.federalInstitution.value).toBe(null);
                expect(component.committeeForm.controls.federalInstitution.disabled).toBe(true);
            });

            it('should set federalLawEstablishment to true and disable it', () => {
                expect(component.committeeForm.controls.federalLawEstablishment.value).toBe(true);
                expect(component.committeeForm.controls.federalLawEstablishment.disabled).toBe(true);
            });

            it('should enable additionalAuthorityMembers when canEditAll is true', () => {
                expect(component.committeeForm.controls.additionalAuthorityMembers.enabled).toBe(true);
            });

            it('should disable legalFormId and set to null', () => {
                expect(component.committeeForm.controls.legalFormId.value).toBe(null);
                expect(component.committeeForm.controls.legalFormId.disabled).toBe(true);
            });

            it('should call updateValidityForForm', () => {
                expect(updateValidityForFormSpy).toHaveBeenCalled();
            });
        });

        describe('Administration Committee (Verwaltungskommissionen)', () => {
            beforeEach(() => {
                component.committeeForm.controls.committeeTypeId.setValue(configsServiceMock.frontendConfig.entityIds.committeeType.administrationId);
                fixture.detectChanges();
            });

            it('should emit extraParliamentaryCommission as true', () => {
                expect(component.isExtraParliamentaryCommmission.emit).toHaveBeenCalledWith(true);
            });

            it('should set levelId to federalCouncilId and disable it', () => {
                expect(component.committeeForm.controls.levelId.value).toBe(configsServiceMock.frontendConfig.entityIds.committeeLevel.federalCouncilId);
                expect(component.committeeForm.controls.levelId.disabled).toBe(true);
            });

            it('should enable marketOrientated when canEditAll is true', () => {
                expect(component.committeeForm.controls.marketOrientated.enabled).toBe(true);
            });

            it('should set federalInstitution to null and disable it', () => {
                expect(component.committeeForm.controls.federalInstitution.value).toBe(null);
                expect(component.committeeForm.controls.federalInstitution.disabled).toBe(true);
            });

            it('should enable federalLawEstablishment when canEditAll is true', () => {
                expect(component.committeeForm.controls.federalLawEstablishment.enabled).toBe(true);
            });

            it('should enable additionalAuthorityMembers when canEditAll is true', () => {
                expect(component.committeeForm.controls.additionalAuthorityMembers.enabled).toBe(true);
            });

            it('should disable legalFormId and set to null', () => {
                expect(component.committeeForm.controls.legalFormId.value).toBe(null);
                expect(component.committeeForm.controls.legalFormId.disabled).toBe(true);
            });

            it('should call updateValidityForForm', () => {
                expect(updateValidityForFormSpy).toHaveBeenCalled();
            });
        });

        describe('Management Committee (Leitungsorgane)', () => {
            beforeEach(() => {
                component.committeeForm.controls.committeeTypeId.setValue(configsServiceMock.frontendConfig.entityIds.committeeType.managementId);
                fixture.detectChanges();
            });

            it('should emit extraParliamentaryCommission as false', () => {
                expect(component.isExtraParliamentaryCommmission.emit).toHaveBeenCalledWith(false);
            });

            it('should enable levelId when canEditAll is true', () => {
                expect(component.committeeForm.controls.levelId.enabled).toBe(true);
            });

            it('should disable marketOrientated and set to null', () => {
                expect(component.committeeForm.controls.marketOrientated.value).toBe(null);
                expect(component.committeeForm.controls.marketOrientated.disabled).toBe(true);
            });

            it('should enable federalInstitution when canEditAll is true', () => {
                expect(component.committeeForm.controls.federalInstitution.enabled).toBe(true);
            });

            it('should enable federalLawEstablishment when canEditAll is true', () => {
                expect(component.committeeForm.controls.federalLawEstablishment.enabled).toBe(true);
            });

            it('should enable legalFormId when canEditAll is true', () => {
                expect(component.committeeForm.controls.legalFormId.enabled).toBe(true);
            });

            it('should disable additionalAuthorityMembers and set to false', () => {
                expect(component.committeeForm.controls.additionalAuthorityMembers.value).toBe(false);
                expect(component.committeeForm.controls.additionalAuthorityMembers.disabled).toBe(true);
            });

            it('should call updateValidityForForm', () => {
                expect(updateValidityForFormSpy).toHaveBeenCalled();
            });
        });

        describe('Federal Agencies Committee (Vertretungen des Bundes)', () => {
            beforeEach(() => {
                component.committeeForm.controls.committeeTypeId.setValue(configsServiceMock.frontendConfig.entityIds.committeeType.federalAgenciesId);
                fixture.detectChanges();
            });

            it('should emit extraParliamentaryCommission as false', () => {
                expect(component.isExtraParliamentaryCommmission.emit).toHaveBeenCalledWith(false);
            });

            it('should enable levelId when canEditAll is true', () => {
                expect(component.committeeForm.controls.levelId.enabled).toBe(true);
            });

            it('should disable marketOrientated and set to null', () => {
                expect(component.committeeForm.controls.marketOrientated.value).toBe(null);
                expect(component.committeeForm.controls.marketOrientated.disabled).toBe(true);
            });

            it('should enable federalInstitution when canEditAll is true', () => {
                expect(component.committeeForm.controls.federalInstitution.enabled).toBe(true);
            });

            it('should enable legalFormId when canEditAll is true', () => {
                expect(component.committeeForm.controls.legalFormId.enabled).toBe(true);
            });

            it('should disable additionalAuthorityMembers and set to true', () => {
                expect(component.committeeForm.controls.additionalAuthorityMembers.value).toBe(true);
                expect(component.committeeForm.controls.additionalAuthorityMembers.disabled).toBe(true);
            });

            it('should call updateValidityForForm', () => {
                expect(updateValidityForFormSpy).toHaveBeenCalled();
            });
        });

        describe('Federal Agencies Cross Border Committee (Vertretungen des Bundes in grenzüberschreitenden Gremien)', () => {
            beforeEach(() => {
                component.committeeForm.controls.committeeTypeId.setValue(
                    configsServiceMock.frontendConfig.entityIds.committeeType.federalAgenciesCrossBorderId
                );
                fixture.detectChanges();
            });

            it('should emit extraParliamentaryCommission as false', () => {
                expect(component.isExtraParliamentaryCommmission.emit).toHaveBeenCalledWith(false);
            });

            it('should disable marketOrientated and set to null', () => {
                expect(component.committeeForm.controls.marketOrientated.value).toBe(null);
                expect(component.committeeForm.controls.marketOrientated.disabled).toBe(true);
            });

            it('should disable federalInstitution and set to null', () => {
                expect(component.committeeForm.controls.federalInstitution.value).toBe(null);
                expect(component.committeeForm.controls.federalInstitution.disabled).toBe(true);
            });

            it('should disable additionalAuthorityMembers and set to true', () => {
                expect(component.committeeForm.controls.additionalAuthorityMembers.value).toBe(true);
                expect(component.committeeForm.controls.additionalAuthorityMembers.disabled).toBe(true);
            });

            it('should enable legalFormId when canEditAll is true', () => {
                expect(component.committeeForm.controls.legalFormId.enabled).toBe(true);
            });

            it('should call updateValidityForForm', () => {
                expect(updateValidityForFormSpy).toHaveBeenCalled();
            });
        });

        describe('No committee type selected', () => {
            it('should not call any setter methods when committeeTypeId is empty', () => {
                const setAuthoritySpy = vi.spyOn(component, 'setAuthorityCommitteeFields' as never);
                const setAdministrationSpy = vi.spyOn(component, 'setAdminisistrationCommitteeFields' as never);
                const setManagementSpy = vi.spyOn(component, 'setManagementCommitteeFields' as never);
                const setFederalAgenciesSpy = vi.spyOn(component, 'setFederalAgenciesCommitteeFields' as never);
                const setFederalAgenciesCrossBorderSpy = vi.spyOn(component, 'setFederalAgenciesCrossBorderCommitteeFields' as never);

                component.committeeForm.controls.committeeTypeId.setValue('');
                fixture.detectChanges();

                expect(setAuthoritySpy).not.toHaveBeenCalled();
                expect(setAdministrationSpy).not.toHaveBeenCalled();
                expect(setManagementSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesCrossBorderSpy).not.toHaveBeenCalled();
            });

            it('should not call any setter methods when committeeTypeId is null', () => {
                const setAuthoritySpy = vi.spyOn(component, 'setAuthorityCommitteeFields' as never);
                const setAdministrationSpy = vi.spyOn(component, 'setAdminisistrationCommitteeFields' as never);
                const setManagementSpy = vi.spyOn(component, 'setManagementCommitteeFields' as never);
                const setFederalAgenciesSpy = vi.spyOn(component, 'setFederalAgenciesCommitteeFields' as never);
                const setFederalAgenciesCrossBorderSpy = vi.spyOn(component, 'setFederalAgenciesCrossBorderCommitteeFields' as never);

                component.committeeForm.controls.committeeTypeId.setValue('');
                fixture.detectChanges();

                expect(setAuthoritySpy).not.toHaveBeenCalled();
                expect(setAdministrationSpy).not.toHaveBeenCalled();
                expect(setManagementSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesCrossBorderSpy).not.toHaveBeenCalled();
            });
        });

        describe('Unknown committee type', () => {
            it('should not call any setter methods for unknown committee type', () => {
                const setAuthoritySpy = vi.spyOn(component, 'setAuthorityCommitteeFields' as never);
                const setAdministrationSpy = vi.spyOn(component, 'setAdminisistrationCommitteeFields' as never);
                const setManagementSpy = vi.spyOn(component, 'setManagementCommitteeFields' as never);
                const setFederalAgenciesSpy = vi.spyOn(component, 'setFederalAgenciesCommitteeFields' as never);
                const setFederalAgenciesCrossBorderSpy = vi.spyOn(component, 'setFederalAgenciesCrossBorderCommitteeFields' as never);

                component.committeeForm.controls.committeeTypeId.setValue('unknown-committee-type-id');
                fixture.detectChanges();

                expect(setAuthoritySpy).not.toHaveBeenCalled();
                expect(setAdministrationSpy).not.toHaveBeenCalled();
                expect(setManagementSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesSpy).not.toHaveBeenCalled();
                expect(setFederalAgenciesCrossBorderSpy).not.toHaveBeenCalled();
            });
        });
    });

    describe('vacanciesInCurrentTermOfOffice', () => {
        it('should return null if selectedCommitteeLevelId is not federalCouncilId', () => {
            component.committeeForm.controls.levelId.setValue('NOT_FEDERAL');

            fixture.detectChanges();

            expect(component.vacanciesInCurrentTermOfOffice()).toBeNull();
        });

        it('should return correct vacancies when membersCount is below minimum', () => {
            component.committeeForm.controls.levelId.setValue('federalCouncilId');
            component.committeeForm.controls.minimalMembers.setValue(5);
            component.committeeModification.set({membersCount: 3} as GeneralElectionCommitteeUpdate);

            fixture.detectChanges();

            expect(component.vacanciesInCurrentTermOfOffice()).toBe(2);
        });

        it('should return 0 when membersCount is above minimum', () => {
            component.committeeForm.controls.levelId.setValue('federalCouncilId');
            component.committeeForm.controls.minimalMembers.setValue(5);
            component.committeeModification.set({membersCount: 7} as GeneralElectionCommitteeUpdate);

            fixture.detectChanges();

            expect(component.vacanciesInCurrentTermOfOffice()).toBe(0);
        });

        it('should return 0 when membersCount equals minimum', () => {
            component.committeeForm.controls.levelId.setValue('federalCouncilId');
            component.committeeForm.controls.minimalMembers.setValue(5);
            component.committeeModification.set({membersCount: 5} as GeneralElectionCommitteeUpdate);

            fixture.detectChanges();

            expect(component.vacanciesInCurrentTermOfOffice()).toBe(0);
        });

        it('should handle undefined membersCount and minimalMembers', () => {
            component.committeeForm.controls.levelId.setValue('federalCouncilId');
            component.committeeForm.controls.minimalMembers.setValue(undefined);
            component.committeeModification.set({} as GeneralElectionCommitteeUpdate);

            fixture.detectChanges();

            expect(component.vacanciesInCurrentTermOfOffice()).toBe(0);
        });
    });
});

// The form is loaded and changed from outside its own template events (model, effects, admin role); the real fields must show it.
describe('GeneralElectionCommitteeDataFormComponent rendering', () => {
    const isAdminRendering$ = new BehaviorSubject(false);
    let component: GeneralElectionCommitteeDataFormComponent;
    let fixture: ComponentFixture<GeneralElectionCommitteeDataFormComponent>;

    const loadedCommittee = {
        id: '1',
        canEditAll: true,
        canEditDepartment: true,
        canEditLegalbase: true,
        descriptionGerman: 'Kommission',
        descriptionFrench: 'Commission',
        descriptionItalian: 'Commissione',
        descriptionRomansh: 'Cumissiun',
        levelId: 'levelId',
        departmentId: 'departmentId',
        officeId: 'officeId',
        committeeTypeId: 'committeeTypeId',
        termOfOfficeId: 'termOfOfficeId',
        additionalAuthorityMembers: false,
    } as unknown as GeneralElectionCommitteeUpdate;

    const fieldOf = (control: AbstractControl) => formFieldOf(fixture, control);

    beforeEach(async () => {
        isAdminRendering$.next(false);
        TestBed.configureTestingModule({
            imports: [
                GeneralElectionCommitteeDataFormComponent,
                MockPipe(TranslatePipe),
                MockComponents(MatSelect, MatOption, MatDatepicker, MatDatepickerToggle, HelpTooltipComponent, MembersTooltipContentComponent),
                MockDirectives(MatDatepickerInput, MatSuffix, CdkTextareaAutosize, ObUnsavedChangesDirective, ObErrorMessagesDirective),
            ],
            providers: [
                {
                    provide: MasterDataService,
                    useValue: {
                        levels: signal([]),
                        offices: signal([]),
                        departments: signal([]),
                        committeeTypes: signal([]),
                        legalForms: signal([]),
                        terms: signal([]),
                    },
                },
                {provide: ErrorService, useValue: {getControlError: (errors: object | null) => Object.keys(errors ?? {}).join(',')}},
                {provide: AuthService, useValue: {isAdmin$: isAdminRendering$}},
                {
                    provide: ConfigsService,
                    useValue: {
                        frontendConfig: {
                            entityIds: {
                                committeeType: {
                                    authorityId: 'authorityId',
                                    administrationId: 'administrationId',
                                    managementId: 'managementId',
                                    federalAgenciesId: 'f',
                                    federalAgenciesCrossBorderId: 'fc',
                                },
                                committeeLevel: {federalCouncilId: 'federalCouncilId'},
                                termOfOffice: {period4YearsInGeneralElectionId: 'p'},
                            },
                        },
                    },
                },
            ],
        });
        fixture = TestBed.createComponent(GeneralElectionCommitteeDataFormComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should render a loaded committee read-only when the user may not edit it', async () => {
        component.committeeModification.set({...loadedCommittee, canEditAll: false, canEditDepartment: false, canEditLegalbase: false});
        await fixture.whenStable();

        expect(fieldOf(component.committeeForm.controls.descriptionGerman).classList).toContain('mat-form-field-disabled');
        expect(fieldOf(component.committeeForm.controls.descriptionGerman).querySelector('textarea')!.value).toBe('Kommission');
    });

    it('should enable the begin date when the admin role arrives after the committee', async () => {
        component.committeeModification.set(loadedCommittee);
        await fixture.whenStable();
        expect(fieldOf(component.committeeForm.controls.beginDate).classList).toContain('mat-form-field-disabled');

        isAdminRendering$.next(true);
        await fixture.whenStable();

        expect(fieldOf(component.committeeForm.controls.beginDate).classList).not.toContain('mat-form-field-disabled');
    });

    it("should update a parent's Save button when the user edits the loaded committee", async () => {
        @Component({
            selector: 'apg-test-host',
            template: `<apg-ge-committee-data-form [(committeeModification)]="committee" />
                <button [disabled]="!formComponent().committeeForm.dirty || !formComponent().committeeForm.valid">Save</button>`,
            changeDetection: ChangeDetectionStrategy.OnPush,
            imports: [GeneralElectionCommitteeDataFormComponent],
        })
        class HostComponent {
            readonly committee = signal<GeneralElectionCommitteeUpdate | undefined>(undefined);
            readonly formComponent = viewChild.required(GeneralElectionCommitteeDataFormComponent);
        }
        const host = TestBed.createComponent(HostComponent);
        const saveButton = () => host.nativeElement.querySelector('button') as HTMLButtonElement;
        host.componentInstance.committee.set(loadedCommittee);
        await host.whenStable();
        expect(saveButton().disabled).toBe(true);

        const description = host.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        description.value = 'Neue Kommission';
        description.dispatchEvent(new Event('input'));
        await host.whenStable();

        expect(saveButton().disabled).toBe(false);
    });
});
