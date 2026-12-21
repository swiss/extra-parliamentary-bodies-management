import {Component, signal, ChangeDetectionStrategy, WritableSignal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {FormBuilder, ReactiveFormsModule} from '@angular/forms';
import {By} from '@angular/platform-browser';
import {LangChangeEvent, TranslateService} from '@ngx-translate/core';
import {FroalaService} from '@shared/froala.service';
import {FroalaEditorModule} from 'angular-froala-wysiwyg';
import {MockModule} from 'ng-mocks';
import {BehaviorSubject, Observable, Subject} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {ConfigsService} from '../../configs.service';
import {RichTextEditorComponent} from './rich-text-editor.component';

@Component({
    selector: 'apg-test-host',
    template: `
        <form [formGroup]="form">
            <apg-rich-text-editor controlName="name" title="Name" [heightMin]="heightMin()" [heightMax]="heightMax()" [plugins]="['flite', 'lance']" />
        </form>
    `,
    standalone: true,
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, RichTextEditorComponent],
})
class TestHostComponent {
    form = new FormBuilder().group({
        name: ['test content'],
        age: [30],
    });

    heightMin = signal<number | undefined>(undefined);
    heightMax = signal<number | undefined>(undefined);
}

describe('RichTextEditorComponent', () => {
    let component: RichTextEditorComponent;
    let fixture: ComponentFixture<TestHostComponent>;

    let froalaKey$: Subject<string>;
    const configsServiceMock = {
        getFroalaKey: () => froalaKey$,
    };

    const createHostWithPendingFroalaKey = (): {host: ComponentFixture<TestHostComponent>; editor: RichTextEditorComponent} => {
        froalaKey$ = new Subject<string>();
        const host = TestBed.createComponent(TestHostComponent);
        host.detectChanges();
        return {host, editor: host.debugElement.query(By.directive(RichTextEditorComponent)).componentInstance};
    };

    const authServiceMock = {
        userInfo$: new BehaviorSubject({}),
    };

    let langChangeSub: BehaviorSubject<LangChangeEvent>;
    let translateServiceMock: {onLangChange: Observable<LangChangeEvent>; getCurrentLang: () => string};
    let froalaServiceMock: {pluginsReady: WritableSignal<boolean>};

    beforeEach(async () => {
        froalaServiceMock = {pluginsReady: signal(true)};
        froalaKey$ = new BehaviorSubject('test-key');
        langChangeSub = new BehaviorSubject<LangChangeEvent>({lang: 'fr', translations: {}});
        translateServiceMock = {
            onLangChange: langChangeSub.asObservable(),
            getCurrentLang: () => 'fr',
        };

        await TestBed.configureTestingModule({
            imports: [TestHostComponent, ReactiveFormsModule, MockModule(FroalaEditorModule), RichTextEditorComponent],
            providers: [
                {provide: TranslateService, useValue: translateServiceMock},
                {provide: ConfigsService, useValue: configsServiceMock},
                {provide: AuthService, useValue: authServiceMock},
                {provide: FroalaService, useValue: froalaServiceMock},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(TestHostComponent);
        component = fixture.debugElement.query(By.directive(RichTextEditorComponent)).componentInstance;

        Object.defineProperty(component, 'editorDirective', {
            value: () => ({
                _editor: {
                    edit: {
                        on: vi.fn(),
                        off: vi.fn(),
                    },
                },
            }),
        });

        vi.spyOn(component as any, 'monitorControlStatus').mockImplementation(() => {});
        vi.spyOn(component as any, 'reloadEditor').mockImplementation(() => {});
        vi.spyOn(component as any, 'enableOrDisableEditor').mockImplementation(() => {});

        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should render the editor only after the Froala plugins are initialized', () => {
        froalaServiceMock.pluginsReady.set(false);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.annotations-container')).toBeNull();

        froalaServiceMock.pluginsReady.set(true);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.annotations-container')).not.toBeNull();
    });

    it('should not render the editor before the froala key is loaded', () => {
        const {host} = createHostWithPendingFroalaKey();

        expect(host.nativeElement.querySelector('.annotations-container')).toBeNull();
    });

    it('should render the editor with the loaded froala key', async () => {
        const {host, editor} = createHostWithPendingFroalaKey();

        froalaKey$.next('loaded-key');
        await host.whenStable();

        expect(host.nativeElement.querySelector('.annotations-container')).not.toBeNull();
        expect(editor.options()).toEqual(expect.objectContaining({key: 'loaded-key'}));
    });

    it('should render the editor without key if the froala key cannot be loaded', async () => {
        const {host, editor} = createHostWithPendingFroalaKey();

        froalaKey$.error(new Error('forbidden'));
        await host.whenStable();

        expect(host.nativeElement.querySelector('.annotations-container')).not.toBeNull();
        expect(editor.options()).toEqual(expect.objectContaining({key: ''}));
    });

    it('should initialize with input values', () => {
        expect(component.controlName()).toBe('name');
        expect(component.title()).toBe('Name');
    });

    it('should have default height values', () => {
        expect(component.heightMin()).toBeUndefined();
        expect(component.heightMax()).toBeUndefined();
    });

    it('should set language from translate service', () => {
        expect(component.language()).toBe('fr');

        langChangeSub.next({lang: 'de', translations: {}});
        fixture.detectChanges();

        expect(component.language()).toBe('de');
    });

    it('should correctly generate options based on inputs', () => {
        const expectedOptions = {
            attribution: false,
            charCounterCount: false,
            events: {
                initialized: expect.any(Function),
                'flite:init': expect.any(Function),
                'lance::init': expect.any(Function),
            },
            flite: {
                allowQuitWithChanges: true,
            },
            lance: {
                undoPolicy: 'all',
                useTextSelection: 'all',
            },
            heightMax: 9999,
            heightMin: 100,
            immediatelyUpdateAngularComponent: true,
            key: 'test-key',
            language: 'fr',
            placeholderText: '',
            pluginsEnabled: ['flite', 'lance'],
            toolbarButtons: {
                moreText: {
                    buttons: ['bold', 'italic', 'subscript', 'superscript'],
                    buttonsVisible: 10,
                },
                moreParagraph: {
                    buttons: [
                        'flite-toggletracking',
                        'flite-toggleshow',
                        'flite-acceptall',
                        'flite-rejectall',
                        'flite-acceptone',
                        'flite-rejectone',
                        'annotate',
                    ],
                    buttonsVisible: 10,
                },
                moreMisc: {
                    buttons: ['undo', 'redo'],
                    align: 'right',
                    buttonsVisible: 4,
                },
            },
            wordPasteKeepFormatting: false,
            wordPasteModal: false,
        };

        expect(component.options()).toEqual(expectedOptions);
    });

    it('should update options with custom heights', () => {
        fixture.componentInstance.heightMin.set(200);
        fixture.componentInstance.heightMax.set(800);
        fixture.detectChanges();

        expect(component.options()).toEqual(
            expect.objectContaining({
                heightMin: 200,
                heightMax: 800,
            })
        );
    });

    it('should recreate the editor when Froala initialized without its editing area', () => {
        const recreateEditor = vi.spyOn(component as any, 'recreateEditor');
        (component as any).elementRef.nativeElement.querySelectorAll('.fr-element').forEach((element: Element) => element.remove());

        (component.options() as any).events.initialized();

        expect(recreateEditor).toHaveBeenCalled();
    });

    it('should keep the editor when Froala initialized with its editing area', () => {
        const recreateEditor = vi.spyOn(component as any, 'recreateEditor');
        const editingArea = document.createElement('div');
        editingArea.className = 'fr-element';
        (component as any).elementRef.nativeElement.appendChild(editingArea);

        (component.options() as any).events.initialized();

        expect(recreateEditor).not.toHaveBeenCalled();
    });

    describe('disabled state on initialization', () => {
        const edit = {on: vi.fn(), off: vi.fn()};

        beforeEach(() => {
            Object.defineProperty(component, 'editorDirective', {value: () => ({_editor: {edit}})});
            const editingArea = document.createElement('div');
            editingArea.className = 'fr-element';
            (component as any).elementRef.nativeElement.appendChild(editingArea);
        });

        it('should disable the editor when its control is disabled', () => {
            fixture.componentInstance.form.controls.name.disable();

            (component.options() as any).events.initialized();

            expect(edit.off).toHaveBeenCalled();
            expect(edit.on).not.toHaveBeenCalled();
        });

        it('should enable the editor when its control is enabled', () => {
            (component.options() as any).events.initialized();

            expect(edit.on).toHaveBeenCalled();
            expect(edit.off).not.toHaveBeenCalled();
        });
    });

    describe('changes from the editor', () => {
        // Same order as the forms API uses for values from the editor.
        const updateFromEditor = (value: string) => {
            fixture.componentInstance.form.controls.name.markAsDirty();
            fixture.componentInstance.form.controls.name.setValue(value);
        };

        const interact = () => fixture.nativeElement.querySelector('apg-rich-text-editor').dispatchEvent(new KeyboardEvent('keydown', {bubbles: true}));

        it('should keep the form pristine when the editor rewrites the content before the user interacts with it', () => {
            updateFromEditor('<p>test content</p>');

            expect(fixture.componentInstance.form.pristine).toBe(true);
            expect(fixture.componentInstance.form.controls.name.value).toBe('<p>test content</p>');
        });

        it('should mark the form dirty when the user changes the content', () => {
            interact();
            updateFromEditor('<p>edited</p>');

            expect(fixture.componentInstance.form.dirty).toBe(true);
        });

        it('should ignore rewrites again after the form is reset', () => {
            interact();
            updateFromEditor('<p>edited</p>');
            fixture.componentInstance.form.reset({name: '<p>saved</p>', age: 30});

            updateFromEditor('<p>saved</p>\n');

            expect(fixture.componentInstance.form.pristine).toBe(true);
        });
    });

    it('should track updating state', () => {
        expect(component.isUpdating()).toBe(false);
    });

    it('should set up lifecycle hooks and initialize component correctly', () => {
        expect(component['monitorControlStatus']).toHaveBeenCalled();
        expect(component['reloadEditor']).toHaveBeenCalled();
        expect(component['enableOrDisableEditor']).toHaveBeenCalled();
    });

    describe('flite plugin', () => {
        const mockAddDictionary = vi.fn();
        const mockSetLanguage = vi.fn();
        const mockSetUserInfo = vi.fn();

        const mockRefresh = vi.fn();
        const mockEditor = {
            toolbar: {
                refresh: mockRefresh,
            },
        };

        beforeEach(() => {
            const mockFliteEvent = {
                flite: {
                    setLanguage: mockSetLanguage,
                    addDictionary: mockAddDictionary,
                    setUserInfo: mockSetUserInfo,
                },
            };

            const options = component.options() as any;
            options.events['flite:init'](mockFliteEvent);

            Object.defineProperty(component, 'editorDirective', {
                value: () => ({
                    _editor: mockEditor,
                }),
            });
        });

        it('should call event.flite.setUserInfo when flite:init event is triggered', () => {
            const userInfo = {
                email: 'test@example.com',
                firstName: 'John',
                lastName: 'Doe',
            };

            authServiceMock.userInfo$.next(userInfo);

            expect(mockSetUserInfo).toHaveBeenCalledWith({
                id: 'test@example.com',
                name: 'John Doe',
            });
        });

        it('should refresh toolbar when flite:init event is triggered', () => {
            expect(mockRefresh).toHaveBeenCalled();
        });

        it('should set language on flite:init event', () => {
            expect(mockAddDictionary).toHaveBeenCalledWith('it', {});
            expect(mockSetLanguage).toHaveBeenCalledWith('fr');
        });
    });

    describe('lance plugin', () => {
        const mockCreateAnnotationsUI = vi.fn();
        const mockRefresh = vi.fn();
        const mockGetAnnotations = vi.fn();
        const mockAddUsers = vi.fn();
        const mockSetUserId = vi.fn();

        const mockAnnotations = {
            addUsers: mockAddUsers,
            setUserId: mockSetUserId,
        };

        const mockLanceUI = {
            init: vi.fn(),
        };

        const mockEditor = {
            toolbar: {
                refresh: mockRefresh,
            },
        };

        let lanceEventHandler: any;

        beforeEach(() => {
            mockCreateAnnotationsUI.mockReturnValue(mockLanceUI);
            mockGetAnnotations.mockReturnValue(mockAnnotations);

            const options = component.options() as any;
            lanceEventHandler = options.events['lance::init'];

            Object.defineProperty(component, 'editorDirective', {
                value: () => ({
                    _editor: mockEditor,
                }),
            });
        });

        it('should add Italian dictionary when lance::init event is triggered', async () => {
            const mockSetLanguage = vi.fn().mockResolvedValue(undefined);
            const mockAddDictionary = vi.fn();
            const mockLanceUIInit = vi.fn().mockResolvedValue(undefined);
            const mockAddUsers = vi.fn();
            const mockSetUserId = vi.fn();

            const mockLanceEvent = {
                lance: {
                    setLanguage: mockSetLanguage,
                    addDictionary: mockAddDictionary,
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: mockLanceUIInit}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: mockAddUsers,
                        setUserId: mockSetUserId,
                    }),
                },
            };

            await lanceEventHandler(mockLanceEvent);

            expect(mockAddDictionary).toHaveBeenCalledWith('it', {});
        });

        it('should set language on lance::init event', async () => {
            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: vi.fn().mockResolvedValue(undefined)}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: vi.fn(),
                        setUserId: vi.fn(),
                    }),
                },
            };

            await lanceEventHandler(mockLanceEvent);

            expect(mockLanceEvent.lance.setLanguage).toHaveBeenCalledWith('fr');
        });

        it('should create annotations UI with correct configuration when container exists', async () => {
            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: vi.fn().mockResolvedValue(undefined)}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: vi.fn(),
                        setUserId: vi.fn(),
                    }),
                },
            };

            await lanceEventHandler(mockLanceEvent);

            expect(mockLanceEvent.lance.App.LANCE.createAnnotationsUI).toHaveBeenCalledWith({type: 'aligned'});
        });

        it('should initialize annotations UI with correct options', async () => {
            const container = fixture.nativeElement.querySelector('.annotations-container');
            const mockLanceUIInit = vi.fn().mockResolvedValue(undefined);

            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: mockLanceUIInit}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: vi.fn(),
                        setUserId: vi.fn(),
                    }),
                },
            };

            await lanceEventHandler(mockLanceEvent);

            expect(mockLanceUIInit).toHaveBeenCalledWith({
                owner: mockLanceEvent.lance.getAnnotations(),
                generateUI: true,
                container,
                resolvedDisplayPolicy: 'fold',
            });
        });

        it('should add user info to annotations when lance::init event is triggered', async () => {
            const userInfo = {
                email: 'test@example.com',
                firstName: 'Jane',
                lastName: 'Smith',
            };

            const mockAddUsers = vi.fn();
            const mockSetUserId = vi.fn();

            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: vi.fn().mockResolvedValue(undefined)}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: mockAddUsers,
                        setUserId: mockSetUserId,
                    }),
                },
            };

            authServiceMock.userInfo$.next(userInfo);

            await lanceEventHandler(mockLanceEvent);

            expect(mockAddUsers).toHaveBeenCalledWith([{id: 'test@example.com', name: 'Jane Smith'}]);
        });

        it('should set user ID in annotations when lance::init event is triggered', async () => {
            const userInfo = {
                email: 'test@example.com',
                firstName: 'Jane',
                lastName: 'Smith',
            };

            const mockSetUserId = vi.fn();

            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: vi.fn().mockResolvedValue(undefined)}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: vi.fn(),
                        setUserId: mockSetUserId,
                    }),
                },
            };

            authServiceMock.userInfo$.next(userInfo);

            await lanceEventHandler(mockLanceEvent);

            expect(mockSetUserId).toHaveBeenCalledWith('test@example.com');
        });

        it('should refresh toolbar when lance::init event is triggered', async () => {
            const mockLanceEvent = {
                lance: {
                    setLanguage: vi.fn().mockResolvedValue(undefined),
                    addDictionary: vi.fn(),
                    App: {
                        LANCE: {
                            createAnnotationsUI: vi.fn().mockReturnValue({init: vi.fn().mockResolvedValue(undefined)}),
                        },
                    },
                    getAnnotations: vi.fn().mockReturnValue({
                        addUsers: vi.fn(),
                        setUserId: vi.fn(),
                    }),
                },
            };

            await lanceEventHandler(mockLanceEvent);

            expect(mockRefresh).toHaveBeenCalled();
        });
    });
});
