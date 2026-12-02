import {DOCUMENT, EventEmitter, signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ReactiveFormsModule} from '@angular/forms';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepicker, MatDatepickerModule, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule, MatFormField} from '@angular/material/select';
import {ActivatedRoute, ActivatedRouteSnapshot} from '@angular/router';
import {GeneralElectionCommitteeList} from '@api/GeneralElectionCommitteeList';
import {Office} from '@api/Office';
import {LangChangeEvent, TranslatePipe, TranslateService} from '@ngx-translate/core';
import {WINDOW, ObHttpApiInterceptorEvents, ObNotificationService} from '@oblique/oblique';
import {MasterDataService} from '@shared/master-data.service';
import {MockModule, MockComponents, MockPipe, MockService} from 'ng-mocks';
import {BehaviorSubject, of} from 'rxjs';
import {Mocked} from 'vitest';
import {AuthService} from '../../auth/auth.service';
import {GeneralElectionCommitteesService} from '../../general-election/ge-committees/ge-committees.service';
import {FormLettersSenderService} from '../form-letters-sender/form-letters-sender.service';
import {RecipientsComponent} from './recipients.component';
import {RecipientsService} from './recipients.service';

describe('RecipientsComponent', () => {
    let component: RecipientsComponent;
    let fixture: ComponentFixture<RecipientsComponent>;

    const reloadSubject: BehaviorSubject<void> = new BehaviorSubject<void>(undefined);

    const committeeList: GeneralElectionCommitteeList[] = [
        {id: 'id1', description: 'desc1'} as GeneralElectionCommitteeList,
        {id: 'id2', description: 'desc2'} as GeneralElectionCommitteeList,
    ];

    const generalElectionCommitteesServiceMock = {
        reload$: reloadSubject,
        getCommitteeListForExport: vi.fn().mockReturnValue(of(committeeList)),
    };

    const recipientsServiceMock: Mocked<RecipientsService> = {
        generateReport: vi.fn().mockReturnValue(of(new Blob())),
    } as unknown as Mocked<RecipientsService>;

    const activatedRouteMock: Partial<ActivatedRoute> = {
        snapshot: {
            data: {isGeneralElection: false},
        } as unknown as ActivatedRouteSnapshot,
    };

    const interceptorEventsMock: Mocked<ObHttpApiInterceptorEvents> = {
        deactivateSpinnerOnNextAPICalls: vi.fn(),
        deactivateNotificationOnNextAPICalls: vi.fn(),
    } as unknown as Mocked<ObHttpApiInterceptorEvents>;

    const notificationServiceMock: Mocked<ObNotificationService> = {
        info: vi.fn(),
        success: vi.fn(),
        error: vi.fn(),
    } as unknown as Mocked<ObNotificationService>;

    const masterDataServiceMock = {
        permittedDepartments: vi.fn(),
        permittedOffices: signal([
            {id: 'off1', text: 'Office 1', description: 'Office 1', departmentId: 'dep1'},
            {id: 'off2', text: 'Office 2', description: 'Office 2', departmentId: 'dep2'},
        ] as Office[]),
        electionTypes: signal([
            {id: 'id1', text: 'type1', description: 'desc1', isDeleted: false},
            {id: 'id2', text: 'type2', description: 'desc2', isDeleted: true},
        ]),
        committeeTypes: vi.fn(),
        languages: vi.fn(),
    } as unknown as Partial<MasterDataService>;

    const languageChangeEmitter = new EventEmitter<LangChangeEvent>();
    const translateServiceMock = {
        onLangChange: languageChangeEmitter,
        getCurrentLang: vi.fn(() => 'de'),
        instant: vi.fn(),
    };

    const formLettersSenderServiceMock = {
        getFormLettersSenderList: vi.fn().mockReturnValue(of([])),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                RecipientsComponent,
                MockModule(MatSelectModule),
                MockModule(MatInputModule),
                MockModule(ReactiveFormsModule),
                MockComponents(MatFormField, MatDatepicker, MatDatepickerToggle),
                MockPipe(TranslatePipe),
                MockModule(MatDatepickerModule),
            ],
            providers: [
                {provide: WINDOW, useValue: window},
                {provide: DOCUMENT, useValue: document},
                {provide: RecipientsService, useValue: recipientsServiceMock},
                {provide: ObHttpApiInterceptorEvents, useValue: interceptorEventsMock},
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: GeneralElectionCommitteesService, useValue: generalElectionCommitteesServiceMock},
                {provide: TranslateService, useValue: translateServiceMock},
                {provide: ActivatedRoute, useValue: activatedRouteMock},
                provideNativeDateAdapter(),
                {
                    provide: AuthService,
                    useValue: MockService(AuthService, {
                        isAdmin$: of(true),
                        isDepartmentUser$: of(false),
                        isOfficeUser$: of(false),
                        isSecretariatUser$: of(false),
                        isObserver$: of(false),
                    }),
                },
                {provide: FormLettersSenderService, useValue: formLettersSenderServiceMock},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(RecipientsComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should prune selected offices whose department is no longer selected', () => {
        component.form.controls.departments.setValue(['dep1', 'dep2']);
        component.form.controls.offices.setValue(['off1', 'off2']);

        component.form.controls.departments.setValue(['dep1']);

        expect(component.form.controls.offices.value).toEqual(['off1']);
    });

    it('should empty selected offices when the last department is removed', () => {
        component.form.controls.departments.setValue(['dep1']);
        component.form.controls.offices.setValue(['off1']);

        component.form.controls.departments.setValue([]);

        expect(component.form.controls.offices.value).toEqual([]);
    });

    it('should empty selected offices when departments are reset to null', () => {
        component.form.controls.departments.setValue(['dep1']);
        component.form.controls.offices.setValue(['off1']);

        component.form.controls.departments.setValue(null);

        expect(component.form.controls.offices.value).toEqual([]);
    });

    it('should prune offices from other departments when a department is selected', () => {
        component.form.controls.offices.setValue(['off1', 'off2']);

        component.form.controls.departments.setValue(['dep1']);

        expect(component.form.controls.offices.value).toEqual(['off1']);
    });

    it('should not touch selected offices when nothing needs pruning', () => {
        component.form.controls.departments.setValue(['dep1']);
        component.form.controls.offices.setValue(['off1']);

        const setValueSpy = vi.spyOn(component.form.controls.offices, 'setValue');
        component.form.controls.departments.setValue(['dep1', 'dep2']);

        expect(setValueSpy).not.toHaveBeenCalled();
        expect(component.form.controls.offices.value).toEqual(['off1']);
    });
});
