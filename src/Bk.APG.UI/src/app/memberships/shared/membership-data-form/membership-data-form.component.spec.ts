import {Component, input, model, output, signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideNativeDateAdapter} from '@angular/material/core';
import {ActivatedRoute, ActivatedRouteSnapshot, Router} from '@angular/router';
import {CommitteeDetails} from '@api/CommitteeDetails';
import {CommitteeMembershipValidationResult} from '@api/CommitteeMembershipValidationResult';
import {MembershipCreate} from '@api/MembershipCreate';
import {MembershipUpdate} from '@api/MembershipUpdate';
import {PersonDetails} from '@api/PersonDetails';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObNotificationService, WINDOW} from '@oblique/oblique';
import {ErrorService} from '@shared/error-service.service';
import {MasterDataService} from '@shared/master-data.service';
import {RichTextEditorComponent} from '@shared/rich-text-editor/rich-text-editor.component';
import {MockPipe} from 'ng-mocks';
import {BehaviorSubject, of} from 'rxjs';
import {
    configureLogicOnlyComponent,
    labelledErrorServiceStub,
    RichTextEditorStubComponent,
    useFakeDebounceTimers,
} from '../../../../../tests/component-test-helpers';
import {AuthService} from '../../../auth/auth.service';
import {Role} from '../../../auth/Role';
import {CommitteeOverviewBasicDataComponent} from '../../../committees/committee-details/committee-overview/committee-overview-basic-data/committee-overview-basic-data.component';
import {CommitteesService} from '../../../committees/committees.service';
import {CommitteeJustificationsOverviewComponent} from '../../../committees/shared/committee-justifications-overview/committee-justifications-overview.component';
import {ConfigsService} from '../../../configs.service';
import {PersonsService} from '../../../persons/persons.service';
import {PersonOverviewBasicDataComponent} from '../../../persons/shared/person-overview-basic-data/person-overview-basic-data.component';
import {PersonSearchComponent} from '../../../persons/shared/person-search/person-search.component';
import {HelpTooltipComponent} from '../../../shared/help-tooltip/help-tooltip.component';
import {CommitteeSearchComponent} from '../committee-search/committee-search.component';
import {federalDutyJustificationTexts} from '../federal-duty-justification';
import {MembershipDataFormComponent} from './membership-data-form.component';

describe('MembershipDataFormComponent', () => {
    let component: MembershipDataFormComponent;
    let fixture: ComponentFixture<MembershipDataFormComponent>;
    let membershipAdditionsSignal: ReturnType<typeof signal>;

    let activatedRouteMock: Partial<ActivatedRoute>;
    let notificationServiceMock: Partial<ObNotificationService>;
    let committeesServiceMock: Partial<CommitteesService>;
    let routerMock: Partial<Router>;
    let reloadSubject: BehaviorSubject<void>;

    const translateServiceMock = {
        instant: vi.fn(),
    };

    const roles: Role[] = [];
    const rolesSubject = new BehaviorSubject(roles);
    const authServiceMock = {
        roles$: rolesSubject.asObservable(),
    };
    let masterDataServiceMock: Partial<MasterDataService>;

    beforeEach(() => {
        activatedRouteMock = {
            snapshot: {
                params: {id: '123'},
            } as unknown as ActivatedRouteSnapshot,
        };
        membershipAdditionsSignal = signal([
            {id: 'addition-1', text: 'Membership Addition EN', isDeleted: false},
            {id: 'addition-2', text: 'Deleted Addition', isDeleted: true},
        ]);

        masterDataServiceMock = {
            electionTypes: signal([
                {id: 'id1', text: 'type1', description: 'desc1', isDeleted: false},
                {id: 'id2', text: 'type2', description: 'desc2', isDeleted: true},
            ]),
            electionOffices: signal([
                {id: 'id1', text: 'office1', description: 'desc1', isDeleted: false},
                {id: 'id2', text: 'office2', description: 'desc2', isDeleted: true},
            ]),
            functions: signal([
                {id: 'id1', text: 'function1', description: 'desc1', isDeleted: false},
                {id: 'id2', text: 'function2', description: 'desc2', isDeleted: true},
            ]),
            committeeTypes: vi.fn(),
            terms: vi.fn(),
            membershipAdditions: membershipAdditionsSignal,
        } as unknown as Partial<MasterDataService>;

        notificationServiceMock = {
            success: vi.fn(),
            error: vi.fn(),
        };

        reloadSubject = new BehaviorSubject<void>(undefined);

        committeesServiceMock = {
            createMember: vi.fn(),
            validateMembership: vi
                .fn()
                .mockReturnValue(of({hasErrors: false, tooManyMembers: false, maximumDurationExceeded: false, isAlreadyActiveMember: false})),
            reload$: reloadSubject,
        };

        const errorServiceMock = {
            getControlError: vi.fn(),
        };

        const configsServiceMock = {
            frontendConfig: {
                entityIds: {
                    gender: {
                        maleId: 'maleId',
                        femaleId: 'femaleId',
                    },
                    electionOffice: {
                        federalGovernmentId: 'federalGovernmentId',
                        otherId: 'otherId',
                    },
                    electionType: {
                        newElectionId: 'newElectionId',
                        reElectionId: 'reElectionId',
                        maximumDutyRetirementId: 'maximumDutyRetirementId',
                        deceasedId: 'deceasedId',
                        committeeDissolutionWithdrawalId: 'committee-id',
                    },
                    committeeType: {
                        managementId: 'managementId',
                        federalAgenciesId: 'federalAgenciesId',
                    },
                },
            },
        };

        routerMock = {navigate: vi.fn().mockResolvedValue(true)};

        const personsServiceMock: Partial<PersonsService> = {
            getPersonsByName: vi.fn(),
        };

        configureLogicOnlyComponent(MembershipDataFormComponent, [
            {provide: Router, useValue: routerMock},
            {provide: ActivatedRoute, useValue: activatedRouteMock},
            {provide: MasterDataService, useValue: masterDataServiceMock},
            {provide: ObNotificationService, useValue: notificationServiceMock},
            {provide: CommitteesService, useValue: committeesServiceMock},
            {provide: ErrorService, useValue: errorServiceMock},
            {provide: TranslateService, useValue: translateServiceMock},
            {provide: PersonsService, useValue: personsServiceMock},
            {provide: AuthService, useValue: authServiceMock},
            {provide: ConfigsService, useValue: configsServiceMock},
        ]);

        fixture = TestBed.createComponent(MembershipDataFormComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        component.membershipModification.set({} as MembershipCreate);
        component.membershipForm.controls.membershipAdditionId.setValue('membershipAddition');
        component.membershipForm.controls.justificationLongerDuty.setValue('justificationLongerDuty');
        component.membershipForm.controls.justificationShorterDuty.setValue('justificationShorterDuty');
        component.membershipForm.controls.maximumEmploymentLevel.setValue(20);
        component.membershipForm.controls.remarks.setValue('remarks');
        component.membershipForm.controls.remarksStatus.setValue('remarksStatus');
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should return activeFunctions correctly', () => {
        expect(component.activeFunctions().length).toBe(1);
    });

    it('should return activeElectionTypes correctly', () => {
        expect(component.activeElectionTypes().length).toBe(1);
    });

    it('should return activeElectionOffices correctly', () => {
        expect(component.activeElectionOffices().length).toBe(1);
    });

    it('should be invalid when justificationLongerDuty missing', () => {
        const committeeDetails = {id: '1', extraParliamentaryCommission: true} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.membershipForm.controls.justificationLongerDuty.setValue('');
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 1, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2033, 1, 1));
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(false);

        component.personSelected.set({id: '100'} as PersonDetails);
        component.updateValidity(true);

        expect(component.membershipForm.controls.justificationLongerDuty.valid).toBe(false);
    });

    it('should set the German automatic justification regardless of term length', () => {
        component.committeeEntity.set({
            id: '1',
            extraParliamentaryCommission: true,
            committeeTypeId: 'f2e2af70-d1d4-42b5-b23a-793cbc220064',
        } as CommitteeDetails);
        component.personSelected.set({id: '100', federalDuty: true} as PersonDetails);
        component.validationResults.set({
            hasErrors: false,
            estimatedTermOfOffice: 0,
        } as CommitteeMembershipValidationResult);
        component.membershipForm.controls.justificationLongerDuty.setValue('Existing justification');
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(true);

        component.onFederalDutyCheckboxChange({checked: true} as never);

        expect(component.membershipForm.controls.justificationLongerDuty.value).toBe(federalDutyJustificationTexts.de);
        expect(component.membershipForm.controls.justificationLongerDuty.disabled).toBe(true);
    });

    it('should clear the German automatic justification and re-enable validation when federal duty is disabled', () => {
        component.committeeEntity.set({
            id: '1',
            extraParliamentaryCommission: true,
            committeeTypeId: '0a4b7f1d-d8bf-4932-bece-dd2a51cc2d59',
        } as CommitteeDetails);
        component.personSelected.set({id: '100', federalDuty: true} as PersonDetails);
        component.validationResults.set({
            hasErrors: false,
            estimatedTermOfOffice: 13,
        } as CommitteeMembershipValidationResult);
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(true);
        component.onFederalDutyCheckboxChange({checked: true} as never);

        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(false);
        component.onFederalDutyCheckboxChange({checked: false} as never);

        expect(component.membershipForm.controls.justificationLongerDuty.value).toBe('');
        expect(component.membershipForm.controls.justificationLongerDuty.enabled).toBe(true);
        expect(component.membershipForm.controls.justificationLongerDuty.hasError('required')).toBe(true);
    });

    it('should not apply the automatic justification for other committee types', () => {
        component.committeeEntity.set({id: '1', extraParliamentaryCommission: true, committeeTypeId: 'other'} as CommitteeDetails);
        component.personSelected.set({id: '100', federalDuty: true} as PersonDetails);
        component.validationResults.set({
            hasErrors: false,
            estimatedTermOfOffice: 13,
        } as CommitteeMembershipValidationResult);
        component.membershipForm.controls.justificationLongerDuty.setValue('Existing justification');
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(true);

        component.onFederalDutyCheckboxChange({checked: true} as never);

        expect(component.membershipForm.controls.justificationLongerDuty.value).toBe('Existing justification');
        expect(component.membershipForm.controls.justificationLongerDuty.disabled).toBe(true);
    });

    it('should be invalid when justificationShorterDuty missing', () => {
        const committeeDetails = {id: '1', period4YearsInGeneralElection: true} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.membershipForm.controls.justificationShorterDuty.setValue('');
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 1, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2023, 1, 1));

        component.personSelected.set({id: '100'} as PersonDetails);
        component.updateValidity(true);

        expect(component.membershipForm.controls.justificationShorterDuty.valid).toBe(false);
    });

    it('should be invalid when justificationMemberInFederalDuty missing', () => {
        const committeeDetails = {id: '1', period4YearsInGeneralElection: true} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.membershipForm.controls.justificationMemberInFederalDuty.setValue('');
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(true);

        component.personSelected.set({id: '100', federalDuty: true} as PersonDetails);
        component.updateValidity(true);

        expect(component.membershipForm.controls.justificationMemberInFederalDuty.valid).toBe(false);
    });

    it('should be invalid when justificationMemberInFederalAssembly missing', () => {
        const committeeDetails = {id: '1', period4YearsInGeneralElection: true} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.membershipForm.controls.justificationMemberInFederalAssembly.setValue('');
        component.membershipForm.controls.inCorrelationWithFederalDuty.setValue(true);

        component.personSelected.set({id: '100', federalAssembly: true} as PersonDetails);
        component.updateValidity(true);

        expect(component.membershipForm.controls.justificationMemberInFederalAssembly.valid).toBe(false);
    });

    it('should be invalid when requirementsProfile missing', () => {
        const committeeDetails = {committeeTypeId: 'managementId'} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.membershipForm.controls.requirementsProfile.setValue('');
        component.membershipForm.controls.electionTypeId.setValue('newElectionId');

        component.personSelected.set({id: '100'} as PersonDetails);

        expect(component.membershipForm.controls.requirementsProfile.valid).toBe(false);
    });

    it('should enable requirementsProfile', () => {
        const committeeDetails = {id: '5', committeeTypeId: 'managementId'} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.personSelected.set({id: '100'} as PersonDetails);
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 2, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2030, 2, 1));
        component.membershipForm.controls.electionTypeId.setValue('newElectionId');

        component.updateValidity(false);

        expect(component.membershipForm.controls.requirementsProfile.enabled).toBe(true);
    });

    it('should disable requirementsProfile for other election types', () => {
        const committeeDetails = {id: '5', committeeTypeId: 'managementId'} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.personSelected.set({id: '100'} as PersonDetails);
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 2, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2030, 2, 1));
        component.membershipForm.controls.electionTypeId.setValue('maximumDutyRetirementId');

        expect(component.membershipForm.controls.requirementsProfile.enabled).toBe(false);
    });

    it('should disable requirementsProfile for other committee types', () => {
        const committeeDetails = {id: '5', committeeTypeId: 'otherId'} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.personSelected.set({id: '100'} as PersonDetails);
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 2, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2030, 2, 1));
        component.membershipForm.controls.electionTypeId.setValue('newElectionId');

        expect(component.membershipForm.controls.requirementsProfile.enabled).toBe(false);
    });

    it('should disable requirementsProfile for other election office', () => {
        const committeeDetails = {id: '5', committeeTypeId: 'managementId'} as CommitteeDetails;
        component.committeeEntity.set(committeeDetails);

        component.personSelected.set({id: '100'} as PersonDetails);
        component.membershipForm.controls.beginDate.setValue(new Date(2020, 2, 1));
        component.membershipForm.controls.endDate.setValue(new Date(2099, 2, 1));
        component.membershipForm.controls.electionTypeId.setValue('newElectionId');
        component.membershipForm.controls.electionOfficeId.setValue('otherId');

        component.updateValidity(false);

        expect(component.membershipForm.controls.requirementsProfile.enabled).toBe(false);
    });

    it('should updateValidity set checkbox inCorrelationWithFederalDutyCheckbox true', () => {
        component.personSelected.set({id: '100', federalDuty: true, federalAssembly: true} as PersonDetails);
        component.updateValidity(true);
        expect(component.membershipForm.controls.inCorrelationWithFederalDuty.value).toBe(true);
    });

    it('should updateValidity set checkbox inCorrelationWithFederalDutyCheckbox false', () => {
        component.personSelected.set({id: '100', federalDuty: false, federalAssembly: true} as PersonDetails);
        component.updateValidity(true);
        expect(component.membershipForm.controls.inCorrelationWithFederalDuty.value).toBe(false);
    });

    it('should updateValidity call validation', () => {
        component.personSelected.set({id: '100', federalDuty: true, federalAssembly: true} as PersonDetails);
        component.committeeEntity.set({id: '200'} as CommitteeDetails);
        component.membershipForm.controls.beginDate.setValue(new Date(2001, 5, 5));
        component.membershipForm.controls.endDate.setValue(new Date(2002, 5, 5));
        component.updateValidity(true);
        expect(committeesServiceMock.validateMembership).toHaveBeenCalled();
    });

    it('should hasDeletedElectionOffice return correctly using deleted electionOffice', () => {
        component.membershipModification.set({electionOfficeId: 'id1'} as MembershipUpdate);
        expect(component.hasDeletedElectionOffice()).toBe(false);
    });

    it('should hasDeletedElectionOffice return correctly using active electionOffice', () => {
        component.membershipModification.set({electionOfficeId: 'id2'} as MembershipUpdate);
        expect(component.hasDeletedElectionOffice()).toBe(true);
    });

    it('should hasDeletedFunction return correctly using deleted function', () => {
        component.membershipModification.set({functionId: 'id1'} as MembershipUpdate);
        expect(component.hasDeletedFunction()).toBe(false);
    });

    it('should hasDeletedFunction return correctly using active function', () => {
        component.membershipModification.set({functionId: 'id2'} as MembershipUpdate);
        expect(component.hasDeletedFunction()).toBe(true);
    });

    it('should disable election type in create mode', () => {
        expect(component.membershipForm.controls.electionTypeId.disabled).toBe(true);
    });

    describe('termOfOfficeEndDate', () => {
        it('should set endDate to termOfOfficeEndDate when creating new membership and committee is selected', () => {
            component.isUpdateMode = false;
            const termOfOfficeEndDate = new Date(2025, 11, 31);
            const committeeDetails = {id: '1', termOfOfficeEndDate} as CommitteeDetails;

            component.committeeSelected.set(committeeDetails);
            fixture.detectChanges();

            expect(component.membershipForm.controls.endDate.value).toEqual(termOfOfficeEndDate);
        });

        it('should not set endDate when in update mode', () => {
            component.isUpdateMode = true;
            const termOfOfficeEndDate = new Date(2025, 11, 31);
            const committeeDetails = {id: '1', termOfOfficeEndDate} as CommitteeDetails;
            const originalEndDate = new Date(2024, 5, 15);

            component.membershipForm.controls.endDate.setValue(originalEndDate);
            component.committeeSelected.set(committeeDetails);
            fixture.detectChanges();

            expect(component.membershipForm.controls.endDate.value).toEqual(originalEndDate);
        });

        it('should not set endDate when committee has no termOfOfficeEndDate', () => {
            component.isUpdateMode = false;
            const committeeDetails = {id: '1'} as CommitteeDetails;
            const originalEndDate = component.membershipForm.controls.endDate.value;

            component.committeeSelected.set(committeeDetails);
            fixture.detectChanges();

            expect(component.membershipForm.controls.endDate.value).toEqual(originalEndDate);
        });
    });

    it('should refresh selected membership addition text when membership additions are updated', () => {
        component.membershipAdditionId = 'addition-1';
        component.membershipForm.controls.membershipAdditionId.setValue('Mitgliedschaftszusatz DE', {emitEvent: false});

        membershipAdditionsSignal.set([
            {id: 'addition-1', text: 'Membership Addition FR', isDeleted: false},
            {id: 'addition-2', text: 'Deleted Addition', isDeleted: true},
        ]);
        fixture.detectChanges();

        expect(component.membershipForm.controls.membershipAdditionId.value).toBe('Membership Addition FR');
    });

    describe('activeElectionTypes', () => {
        it('should exclude deleted election types', () => {
            component.membershipForm.controls.electionTypeId.setValue('id1');

            expect(component.activeElectionTypes()).toEqual([
                {
                    id: 'id1',
                    text: 'type1',
                    description: 'desc1',
                    isDeleted: false,
                },
            ]);
        });

        it('should exclude committee dissolution withdrawal when another type is selected', () => {
            masterDataServiceMock.electionTypes!.set([
                {
                    id: 'id1',
                    text: 'type1',
                    description: 'desc1',
                    isDeleted: false,
                },
                {
                    id: 'committee-id',
                    text: 'committee',
                    description: 'desc',
                    isDeleted: false,
                },
            ]);

            component.membershipForm.controls.electionTypeId.setValue('id1');

            expect(component.activeElectionTypes()).toEqual([
                {
                    id: 'id1',
                    text: 'type1',
                    description: 'desc1',
                    isDeleted: false,
                },
            ]);
        });

        it('should include committee dissolution withdrawal when it is selected', () => {
            masterDataServiceMock.electionTypes!.set([
                {
                    id: 'id1',
                    text: 'type1',
                    description: 'desc1',
                    isDeleted: false,
                },
                {
                    id: 'committee-id',
                    text: 'committee',
                    description: 'desc',
                    isDeleted: false,
                },
            ]);

            component.membershipForm.controls.electionTypeId.setValue('committee-id');

            expect(component.activeElectionTypes()).toEqual([
                {
                    id: 'id1',
                    text: 'type1',
                    description: 'desc1',
                    isDeleted: false,
                },
                {
                    id: 'committee-id',
                    text: 'committee',
                    description: 'desc',
                    isDeleted: false,
                },
            ]);
        });
    });

    it('should enable electionTypeId when in update mode and canEditEndDateAndElectionType is true', () => {
        component.isUpdateMode = true;
        component.canEdit = true;
        component.canEditEndDateAndElectionType = true;

        component.membershipForm.controls.electionTypeId.disable();

        (component as any).toggleFormFields(false);

        expect(component.membershipForm.controls.electionTypeId.enabled).toBe(true);
    });

    it('should disable electionTypeId when in update mode and canEditEndDateAndElectionType is false', () => {
        component.isUpdateMode = true;
        component.canEdit = true;
        component.canEditEndDateAndElectionType = false;

        component.membershipForm.controls.electionTypeId.enable();

        (component as any).toggleFormFields(false);

        expect(component.membershipForm.controls.electionTypeId.disabled).toBe(true);
    });
});

@Component({selector: 'apg-person-search', template: ''})
class PersonSearchStubComponent {
    readonly personSelected = model<PersonDetails>();
    readonly updateValidity = output<void>();
}

@Component({selector: 'apg-committee-search', template: ''})
class CommitteeSearchStubComponent {
    readonly committeeSelected = model<CommitteeDetails>();
    readonly updateValidity = output<void>();
}

@Component({selector: 'apg-help-tooltip', template: ''})
class HelpTooltipStubComponent {
    readonly text = input<string>();
    readonly size = input<string>();
}

@Component({selector: 'apg-committee-overview-basic-data', template: ''})
class CommitteeOverviewBasicDataStubComponent {
    readonly committee = input<CommitteeDetails>();
}

@Component({selector: 'apg-committee-justifications-overview', template: ''})
class CommitteeJustificationsOverviewStubComponent {
    readonly committeeDetails = input<CommitteeDetails>();
}

@Component({selector: 'apg-person-overview-basic-data', template: ''})
class PersonOverviewBasicDataStubComponent {
    readonly personDetails = input<PersonDetails>();
}

// The form is changed from asynchronous callbacks (loaded membership, validation responses); the view must show the result.
describe('MembershipDataFormComponent rendering', () => {
    let fixture: ComponentFixture<MembershipDataFormComponent>;
    let validationResult: Partial<CommitteeMembershipValidationResult>;

    const committee = {id: 'c1', extraParliamentaryCommission: true} as CommitteeDetails;
    const person = {id: 'p1', federalDuty: true} as PersonDetails;
    const formField = (label: string) =>
        [...(fixture.nativeElement as HTMLElement).querySelectorAll('mat-form-field')].find(field => field.textContent.includes(label))!;
    const errorOf = (controlName: string) =>
        (fixture.nativeElement as HTMLElement).querySelector(`apg-rich-text-editor[controlName="${controlName}"] + mat-error`)!.textContent.trim();

    beforeEach(() => {
        validationResult = {hasErrors: false};
        TestBed.configureTestingModule({
            imports: [MembershipDataFormComponent, MockPipe(TranslatePipe, (key: string) => key)],
            providers: [
                provideNativeDateAdapter(),
                {provide: TranslateService, useValue: {instant: (key: string) => key}},
                {provide: WINDOW, useValue: window},
                {
                    provide: MasterDataService,
                    useValue: {electionTypes: signal([]), electionOffices: signal([]), functions: signal([]), membershipAdditions: signal([])},
                },
                {provide: CommitteesService, useValue: {validateMembership: vi.fn(() => of(validationResult))}},
                {provide: PersonsService, useValue: {}},
                {provide: ErrorService, useValue: labelledErrorServiceStub},
                {provide: AuthService, useValue: {roles$: of([])}},
                {
                    provide: ConfigsService,
                    useValue: {
                        frontendConfig: {
                            entityIds: {
                                gender: {femaleId: 'femaleId'},
                                electionOffice: {federalGovernmentId: 'federalGovernmentId', otherId: 'otherId'},
                                electionType: {newElectionId: 'newElectionId', reElectionId: 'reElectionId', committeeDissolutionWithdrawalId: 'withdrawalId'},
                                committeeType: {managementId: 'managementId', federalAgenciesId: 'federalAgenciesId'},
                            },
                        },
                    },
                },
            ],
        });
        TestBed.overrideComponent(MembershipDataFormComponent, {
            remove: {
                imports: [
                    PersonSearchComponent,
                    CommitteeSearchComponent,
                    RichTextEditorComponent,
                    HelpTooltipComponent,
                    CommitteeOverviewBasicDataComponent,
                    CommitteeJustificationsOverviewComponent,
                    PersonOverviewBasicDataComponent,
                ],
            },
            add: {
                imports: [
                    PersonSearchStubComponent,
                    CommitteeSearchStubComponent,
                    RichTextEditorStubComponent,
                    HelpTooltipStubComponent,
                    CommitteeOverviewBasicDataStubComponent,
                    CommitteeJustificationsOverviewStubComponent,
                    PersonOverviewBasicDataStubComponent,
                ],
            },
        });
        fixture = TestBed.createComponent(MembershipDataFormComponent);
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('should disable the date fields of a loaded membership that cannot be edited', async () => {
        fixture.componentRef.setInput('isUpdateMode', true);
        fixture.componentRef.setInput('committeeEntity', committee);
        fixture.componentRef.setInput('personEntity', person);
        fixture.componentRef.setInput('membershipModification', {
            id: 'm1',
            beginDate: new Date(2024, 0, 1),
            endDate: new Date(2027, 11, 31),
            canEdit: false,
        });
        await fixture.whenStable();

        expect(formField('membership.details.beginDate').classList).toContain('mat-form-field-disabled');
        expect(formField('membership.details.endDate').classList).toContain('mat-form-field-disabled');
    });

    it('should show the validation result after the end date changed', async () => {
        fixture.componentRef.setInput('committeeEntity', committee);
        fixture.componentRef.setInput('personEntity', person);
        await fixture.whenStable();
        expect((fixture.nativeElement as HTMLElement).querySelector('.validation-text')).toBeNull();

        validationResult = {hasErrors: false, tooManyMembers: true, currentTermOfOffice: 4, estimatedTermOfOffice: 8};
        useFakeDebounceTimers();
        fixture.componentInstance.membershipForm.controls.endDate.setValue(new Date(2031, 11, 31));
        await vi.advanceTimersByTimeAsync(300);
        await fixture.whenStable();

        expect((fixture.nativeElement as HTMLElement).querySelector('.validation-text')!.textContent).toContain('membership.validation.error.tooManyMembers');
        const termTexts = [...(fixture.nativeElement as HTMLElement).querySelectorAll('.term-of-office-text')].map(element =>
            element.textContent.replace(/\s+/g, ' ').trim()
        );
        expect(termTexts).toEqual([
            'membership.details.currentTermDuration: 4 membership.details.years',
            'membership.details.estimatedTermDuration: 8 membership.details.years',
        ]);
        expect(errorOf('justificationMemberInFederalDuty')).toBe('membership.details.justificationMemberInFederalDuty: required');
    });

    it('should enable the fields when the validation response has no errors', async () => {
        fixture.componentRef.setInput('committeeEntity', committee);
        fixture.componentRef.setInput('personEntity', person);
        await fixture.whenStable();
        expect(formField('membership.details.function').classList).toContain('mat-form-field-disabled');

        useFakeDebounceTimers();
        fixture.componentInstance.membershipForm.controls.endDate.setValue(new Date(2031, 11, 31));
        await vi.advanceTimersByTimeAsync(300);
        await fixture.whenStable();

        expect(formField('membership.details.function').classList).not.toContain('mat-form-field-disabled');
    });
});
