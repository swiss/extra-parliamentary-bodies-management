import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {AbstractControl, ControlEvent, FormBuilder, FormControl, FormGroup, PristineChangeEvent, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {ActivatedRoute, ActivatedRouteSnapshot, convertToParamMap, ParamMap, Router} from '@angular/router';
import {InterestUpdate} from '@api/InterestUpdate';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObButtonModule, ObNotificationService, ObUnsavedChangesDirective} from '@oblique/oblique';
import {EntityAuditLogService} from '@shared/entity-audit-log/entity-audit-log.service';
import {HelpTooltipComponent} from '@shared/help-tooltip/help-tooltip.component';
import {MasterDataService} from '@shared/master-data.service';
import {MockComponents, MockDirectives, MockModule, MockPipe} from 'ng-mocks';
import {BehaviorSubject, of, Subject} from 'rxjs';
import {PersonsService} from '../../persons.service';
import {PersonDetailsService} from '../person-details.service';
import {InterestsEditFormComponent} from './interests-edit-form/interests-edit-form.component';
import {PersonInterestsComponent} from './person-interests.component';
import {PersonInterestsService} from './person-interests.service';

describe('PersonInterestsComponent', () => {
    let component: PersonInterestsComponent;
    let fixture: ComponentFixture<PersonInterestsComponent>;

    let currentInterests: InterestUpdate[];
    let formBuilder: FormBuilder;
    let form: FormGroup;
    let eventsSubject: Subject<ControlEvent>;

    const langChangeSubject = new Subject();
    const translateServiceMock = {
        onLangChange: langChangeSubject.asObservable(),
        getCurrentLang: vi.fn(() => 'de'),
    };

    const masterDataServiceMock = {
        getInterestCommittees: vi.fn(),
        getInterestFunctions: vi.fn(),
        getInterestLegalForms: vi.fn(),
        getLegalForms: vi.fn().mockReturnValue(of([])),
    };

    const personInterestsServiceMock = {
        getInterestsByPersonId: vi.fn(),
        saveInterestForPerson: vi.fn(),
    };

    const reloadSubject = new Subject<void>();
    const personsServiceMock = {
        getPersonDetails: vi.fn(),
        reload$: reloadSubject,
    };

    const personDetailsServiceMock = {
        personDetails: signal({}),
        personName: signal(''),
        isInterestsFormDirty: signal(false),
    };

    const notificationServiceMock = {
        success: vi.fn(),
        error: vi.fn(),
    };

    const reloadEntityAuditLogSubject = new Subject<void>();
    const entityAuditLogServiceMock = {
        reload$: reloadEntityAuditLogSubject,
    };

    const paramMapSubject = new BehaviorSubject<ParamMap>(convertToParamMap({id: '123'}));
    const routeMock = {
        paramMap: paramMapSubject.asObservable(),
        snapshot: {
            paramMap: convertToParamMap({id: '123'}),
        } as unknown as ActivatedRouteSnapshot,
    };

    const mockRouter = {navigate: vi.fn()} as unknown as Router;

    beforeEach(async () => {
        eventsSubject = new Subject<ControlEvent>();

        await TestBed.configureTestingModule({
            imports: [
                ReactiveFormsModule,
                MockPipe(TranslatePipe),
                MockModule(MatButtonModule),
                MockModule(ObButtonModule),
                MockComponents(InterestsEditFormComponent, HelpTooltipComponent),
                PersonInterestsComponent,
                MockDirectives(ObUnsavedChangesDirective),
            ],
            providers: [
                {provide: PersonInterestsService, useValue: personInterestsServiceMock},
                {provide: TranslateService, useValue: translateServiceMock},
                {provide: MasterDataService, useValue: masterDataServiceMock},
                {provide: PersonsService, useValue: personsServiceMock},
                {provide: PersonDetailsService, useValue: personDetailsServiceMock},
                {provide: Router, useValue: mockRouter},
                {provide: ActivatedRoute, useValue: routeMock},
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: EntityAuditLogService, useValue: entityAuditLogServiceMock},
            ],
        }).compileComponents();

        currentInterests = [
            {
                id: 'myId1',
                personId: 'personId1',
                interestText: 'myText1 AG',
                text: 'myText1',
                interestLegalFormId: 'a',
                interestFunctionId: 'b',
                interestCommitteeId: 'c',
                legalFormId: 'd',
                uidOrganisationId: '123',
                rowVersion: 123,
                isInactive: false,
                isUid: false,
            },
            {
                id: 'myId2',
                personId: 'personId2',
                interestText: 'myText2 AG',
                text: 'myText2',
                interestLegalFormId: 'b',
                interestFunctionId: 'c',
                interestCommitteeId: 'a',
                legalFormId: 'f',
                uidOrganisationId: '342',
                rowVersion: 456,
                isInactive: true,
                isUid: true,
            },
        ];

        formBuilder = TestBed.inject(FormBuilder);
        form = formBuilder.group({interests: formBuilder.array(currentInterests)});

        personInterestsServiceMock.getInterestsByPersonId.mockReturnValue(of(currentInterests));
        personInterestsServiceMock.saveInterestForPerson.mockReturnValue(of(currentInterests));

        fixture = TestBed.createComponent(PersonInterestsComponent);
        component = fixture.componentInstance;

        component.form = form;
        (component.form.controls.interests as any).events = eventsSubject.asObservable();

        fixture.detectChanges();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize form, interestsForm, and personId', () => {
        expect(component.form).toBeTruthy();
        expect(component.form.controls.interests).toBeTruthy();
        expect(component.personId()).toBe('123');
    });

    it('reset should call reset on interestsEditFormComponent and mark interestsForm as pristine and untouched', () => {
        const editFormComponentMock = {reset: vi.fn()};
        // @ts-ignore
        component.interestsEditFormComponent = () => editFormComponentMock;

        const markAsPristineSpy = vi.spyOn(component.form, 'markAsPristine');
        const markAsUntouchedSpy = vi.spyOn(component.form, 'markAsUntouched');

        component.reset();

        expect(editFormComponentMock.reset).toHaveBeenCalled();
        expect(markAsPristineSpy).toHaveBeenCalled();
        expect(markAsUntouchedSpy).toHaveBeenCalled();
    });

    it('should call saveInterestForPerson and handle success', async () => {
        const editFormComponentMock = {interests: signal<InterestUpdate[]>([])};
        // @ts-ignore
        component.interestsEditFormComponent = () => editFormComponentMock;

        const saveSpy = vi.spyOn(personInterestsServiceMock, 'saveInterestForPerson').mockReturnValue(of(currentInterests));
        const reloadSpy = vi.spyOn(personsServiceMock.reload$, 'next');
        const reloadEntityAuditLogSubject = vi.spyOn(entityAuditLogServiceMock.reload$, 'next');
        const navigateSpy = vi.spyOn(mockRouter, 'navigate').mockResolvedValue(true);

        component.saveInterests();

        expect(saveSpy).toHaveBeenCalledWith('123', expect.any(Array));
        expect(reloadSpy).toHaveBeenCalled();
        expect(reloadEntityAuditLogSubject).toHaveBeenCalled();
        await fixture.whenStable();

        expect(navigateSpy).toHaveBeenCalledWith([]);
        expect(notificationServiceMock.success).toHaveBeenCalledWith('interests.save.success');
        expect(editFormComponentMock.interests()).toEqual(currentInterests);
    });

    describe('ngOnInit', () => {
        it('should update isDataFormDirty on PristineChangeEvent emission', () => {
            eventsSubject.next(new PristineChangeEvent(false, {} as unknown as AbstractControl));
            expect(personDetailsServiceMock.isInterestsFormDirty()).toEqual(true);
            eventsSubject.next(new PristineChangeEvent(true, {} as unknown as AbstractControl));
            expect(personDetailsServiceMock.isInterestsFormDirty()).toEqual(false);
        });
    });
});

// The interests form also changes outside this view's events (loaded, validated and marked dirty in the child forms);
// the Reset and Save buttons must follow its dirty and valid state.
describe('PersonInterestsComponent rendering', () => {
    let component: PersonInterestsComponent;
    let fixture: ComponentFixture<PersonInterestsComponent>;

    const button = (text: string) => ([...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[]).find(b => b.textContent?.includes(text))!;

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [PersonInterestsComponent],
            providers: [
                {provide: PersonInterestsService, useValue: {getInterestsByPersonId: () => of([]), saveInterestForPerson: vi.fn()}},
                {provide: PersonsService, useValue: {reload$: new Subject<void>()}},
                {
                    provide: PersonDetailsService,
                    useValue: {personDetails: signal({noInterest: false}), personName: signal(''), isInterestsFormDirty: signal(false)},
                },
                {provide: Router, useValue: {navigate: vi.fn()}},
                {
                    provide: ActivatedRoute,
                    useValue: {paramMap: of(convertToParamMap({id: '123'})), snapshot: {paramMap: convertToParamMap({id: '123'})}},
                },
                {provide: ObNotificationService, useValue: {success: vi.fn(), error: vi.fn()}},
                {provide: EntityAuditLogService, useValue: {reload$: new Subject<void>()}},
            ],
        });
        TestBed.overrideComponent(PersonInterestsComponent, {
            remove: {imports: [TranslatePipe, InterestsEditFormComponent, HelpTooltipComponent, ObUnsavedChangesDirective]},
            add: {
                imports: [
                    MockPipe(TranslatePipe, (key: string) => key),
                    MockComponents(InterestsEditFormComponent, HelpTooltipComponent),
                    MockDirectives(ObUnsavedChangesDirective),
                ],
            },
        });
        fixture = TestBed.createComponent(PersonInterestsComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should enable Reset and Save as the interests form becomes dirty and valid', async () => {
        expect(button('common.reset').disabled).toBe(true);
        expect(button('interest.save').disabled).toBe(true);

        // what the child form does when an interest is added: a required field is still empty
        component.form.controls.interests.push(new FormControl('', Validators.required));
        component.form.controls.interests.markAsDirty();
        await fixture.whenStable();

        expect(button('common.reset').disabled).toBe(false);
        expect(button('interest.save').disabled).toBe(true);

        component.form.controls.interests.at(0).setValue('Beta AG');
        await fixture.whenStable();

        expect(button('interest.save').disabled).toBe(false);

        // what saving does after the response
        component.form.markAsPristine();
        await fixture.whenStable();

        expect(button('common.reset').disabled).toBe(true);
        expect(button('interest.save').disabled).toBe(true);
    });
});
