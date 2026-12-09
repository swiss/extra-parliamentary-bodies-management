import {provideHttpClient, withXhr} from '@angular/common/http';
import {provideHttpClientTesting} from '@angular/common/http/testing';
import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatTooltipModule} from '@angular/material/tooltip';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObMasterLayoutComponent, ObOutlineDirective} from '@oblique/oblique';
import {FroalaService} from '@shared/froala.service';
import {MockComponent, MockDirective, MockModule, MockPipe} from 'ng-mocks';
import {BehaviorSubject, Subject} from 'rxjs';
import {AppComponent} from './app.component';
import {AuthService} from './auth/auth.service';
import {Role} from './auth/Role';
import {ConfigsService} from './configs.service';
import {GeneralElectionService} from './general-election/general-election.service';
import {InformationService} from './information.service';

describe('AppComponent', () => {
    let component: AppComponent;
    let fixture: ComponentFixture<AppComponent>;
    const onLangChangeSubject = new Subject<{lang: string}>();

    const translateServiceMock = {
        getCurrentLang: vi.fn(() => 'de'),
        use: vi.fn(),
        onLangChange: onLangChangeSubject.asObservable(),
    };
    const isAuthenticated$ = new BehaviorSubject<boolean>(true);
    const userName$ = new BehaviorSubject<string>('test_name');
    const roles$Subject = new Subject<Role[]>();
    const authServiceMock = {
        logout: vi.fn(),
        isAuthenticated$: isAuthenticated$.asObservable(),
        userName$: userName$.asObservable(),
        roles$: roles$Subject.asObservable(),
    };

    const configsServiceMock = {
        frontendConfig: {
            eiamMyAccountUrl: 'https://example.com/account',
            manualUrl: 'https://example.com/manual',
        },
    };

    const generalElectionServiceMock = {
        isGeneralElectionEnabled: vi.fn().mockReturnValue(false),
    };

    const informationServiceMock = {
        applicationVersion: signal('1.0.0'),
    };

    const froalaServiceMock = {
        initializePlugins: vi.fn(),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MockComponent(ObMasterLayoutComponent),
                MockDirective(ObOutlineDirective),
                MockModule(MatButtonModule),
                MockModule(MatIconModule),
                MockModule(MatTooltipModule),
                MockPipe(TranslatePipe),
                AppComponent,
            ],
            providers: [
                {provide: TranslateService, useValue: translateServiceMock},
                {provide: AuthService, useValue: authServiceMock},
                {provide: ConfigsService, useValue: configsServiceMock},
                {provide: GeneralElectionService, useValue: generalElectionServiceMock},
                {provide: InformationService, useValue: informationServiceMock},
                {provide: FroalaService, useValue: froalaServiceMock},
                provideHttpClient(withXhr()),
                provideHttpClientTesting(),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;

        await fixture.whenStable();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should create the app', () => {
        expect(component).toBeTruthy();
    });

    it.each([
        {role: Role.Admin, name: 'Admin', expected: 5},
        {role: Role.Allow, name: 'Allow', expected: 4},
        {role: Role.Department, name: 'Department', expected: 5},
        {role: Role.Office, name: 'Office', expected: 4},
        {role: Role.Secretariat, name: 'Secretariat', expected: 4},
        {role: Role.Observer, name: 'Observer', expected: 4},
    ])('should load navigation for role $name with $expected items', async ({role, expected}) => {
        roles$Subject.next([role]);
        fixture.detectChanges();
        await fixture.whenStable();

        expect(component.navigation().length).toBe(expected);
    });

    it.each([
        {role: Role.Admin, name: 'Admin', expected: 3},
        {role: Role.Allow, name: 'Allow', expected: undefined},
        {role: Role.Department, name: 'Department', expected: 1},
        {role: Role.Office, name: 'Office', expected: undefined},
        {role: Role.Secretariat, name: 'Secretariat', expected: undefined},
        {role: Role.Observer, name: 'Observer', expected: undefined},
    ])('should load administration navigation items for role $name with $expected items', async ({role, expected}) => {
        roles$Subject.next([role]);
        fixture.detectChanges();
        await fixture.whenStable();

        const administrationNavigation = component.navigation().find(nav => nav.id === 'administration')?.children;

        expect(administrationNavigation?.length).toBe(expected);
    });

    it.each([
        {roles: [Role.Admin], generalElectionEnabled: true, expected: true},
        {roles: [Role.Department], generalElectionEnabled: true, expected: true},
        {roles: [Role.Allow], generalElectionEnabled: true, expected: false},
        {roles: [Role.Admin], generalElectionEnabled: false, expected: false},
    ])(
        'should show formLetters export navigation only for allowed roles when general election is enabled',
        async ({roles, generalElectionEnabled, expected}) => {
            generalElectionServiceMock.isGeneralElectionEnabled.mockReturnValue(generalElectionEnabled);
            roles$Subject.next(roles);
            fixture.detectChanges();
            await fixture.whenStable();

            const exportsChildren = component.navigation().find(nav => nav.id === 'exports')?.children ?? [];
            const hasFormLettersEntry = exportsChildren.some(child => child.id === 'formLetters');

            expect(hasFormLettersEntry).toBe(expected);
        }
    );

    it.each([
        {generalElectionEnabled: true, expected: false},
        {generalElectionEnabled: false, expected: true},
    ])('should show the data analysis and data export navigation only when general election is disabled', async ({generalElectionEnabled, expected}) => {
        generalElectionServiceMock.isGeneralElectionEnabled.mockReturnValue(generalElectionEnabled);
        roles$Subject.next([Role.Admin]);
        fixture.detectChanges();
        await fixture.whenStable();

        const exportsChildren = component.navigation().find(nav => nav.id === 'exports')?.children ?? [];

        expect(exportsChildren.some(child => child.id === 'data-analysis')).toBe(expected);
        expect(exportsChildren.some(child => child.id === 'data')).toBe(expected);
    });

    it('should call logout', () => {
        component.logout();

        expect(authServiceMock.logout).toHaveBeenCalledTimes(1);
    });

    it.each([{isAuthenticated: true}, {isAuthenticated: false}])(`should set isAuthenticated`, async ({isAuthenticated}) => {
        isAuthenticated$.next(isAuthenticated);

        expect(component.isAuthenticated()).toEqual(isAuthenticated);

        fixture.detectChanges();

        await fixture.whenStable();
    });

    it('should call froalaService.initializePlugins on initialization', async () => {
        fixture.detectChanges();
        await fixture.whenStable();

        expect(froalaServiceMock.initializePlugins).toHaveBeenCalledTimes(1);
    });

    it('should reinitialize froala plugins when language changes', async () => {
        fixture.detectChanges();
        await fixture.whenStable();

        onLangChangeSubject.next({lang: 'fr'});
        fixture.detectChanges();
        await fixture.whenStable();

        expect(froalaServiceMock.initializePlugins).toHaveBeenCalledTimes(2);
    });
});
