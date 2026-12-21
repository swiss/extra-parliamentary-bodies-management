/* eslint-disable @typescript-eslint/no-explicit-any */
// noinspection JSUnusedGlobalSymbols

import {
    ChangeDetectorRef,
    Component,
    computed,
    DestroyRef,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    OnInit,
    runInInjectionContext,
    Signal,
    signal,
    viewChild,
    ChangeDetectionStrategy,
} from '@angular/core';
import {takeUntilDestroyed, toSignal} from '@angular/core/rxjs-interop';
import {ControlContainer, FormGroupDirective, PristineChangeEvent, ReactiveFormsModule, StatusChangeEvent} from '@angular/forms';
import {TranslateService} from '@ngx-translate/core';
import {FroalaPlugin, FroalaService} from '@shared/froala.service';
import {FroalaEditorDirective, FroalaEditorModule} from 'angular-froala-wysiwyg';
import {catchError, debounceTime, distinctUntilChanged, filter, map, of, startWith} from 'rxjs';
import {AuthService} from '../../auth/auth.service';
import {ConfigsService} from '../../configs.service';
import {HelpTooltipComponent} from '../help-tooltip/help-tooltip.component';

import 'froala-editor/js/languages/de.js';
import 'froala-editor/js/languages/fr.js';
import 'froala-editor/js/languages/it.js';
import 'froala-editor/js/plugins/colors.min.js';
import 'froala-editor/js/plugins/lists.min.js';
import 'froala-editor/js/plugins/table.min.js';

// Events through which the user changes the content, in the editor, its toolbar or the Lance comments.
const userInteractionEvents = ['beforeinput', 'keydown', 'pointerdown', 'paste', 'cut', 'drop'];

@Component({
    selector: 'apg-rich-text-editor',
    templateUrl: './rich-text-editor.component.html',
    styleUrls: ['./rich-text-editor.component.scss'],
    imports: [ReactiveFormsModule, FroalaEditorModule, HelpTooltipComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    viewProviders: [
        {
            provide: ControlContainer,
            useExisting: FormGroupDirective,
        },
    ],
})
export class RichTextEditorComponent implements OnInit {
    editorDirective = viewChild<any>(FroalaEditorDirective);
    isUpdating = signal<boolean>(false);

    controlName = input.required<string>();
    // Compare by status: enableOrDisableEditor re-validates the control, which emits a new event with the same status.
    readonly controlStatus = signal<StatusChangeEvent | undefined>(undefined, {equal: (a, b) => a?.status === b?.status});

    title = input.required<string>();
    helpTooltipTexts = input<string[]>();
    heightMin = input<number>();
    heightMax = input<number>();
    plugins = input<FroalaPlugin[]>([]);

    language: Signal<string | undefined>;
    options: Signal<object>;

    readonly pluginsReady = computed(() => !this.plugins().length || this.froalaService.pluginsReady());

    // undefined until loaded; an empty key shows the editor without a license
    protected readonly froalaKey: Signal<string | undefined>;

    private readonly froalaService = inject(FroalaService);
    private readonly injector = inject(Injector);
    private readonly elementRef = inject(ElementRef<HTMLElement>);
    private readonly configsService = inject(ConfigsService);
    private readonly translateService = inject(TranslateService);
    private readonly cdr = inject(ChangeDetectorRef);
    private readonly form = inject(FormGroupDirective);
    private readonly dr = inject(DestroyRef);
    private readonly authService = inject(AuthService);

    constructor() {
        this.froalaKey = toSignal(this.configsService.getFroalaKey().pipe(catchError(() => of(''))));

        this.language = toSignal(
            this.translateService.onLangChange.pipe(
                map(event => event.lang),
                startWith(this.translateService.getCurrentLang()!),
                distinctUntilChanged(),
                takeUntilDestroyed()
            )
        );

        this.options = computed<object>(() => ({
            attribution: false,
            charCounterCount: false,
            heightMax: this.heightMax() ?? 9999,
            heightMin: this.heightMin() ?? 100,
            immediatelyUpdateAngularComponent: true,
            key: this.froalaKey(),
            language: this.language(),
            placeholderText: '',
            toolbarButtons: {
                moreText: {
                    buttons: ['bold', 'italic', 'subscript', 'superscript'],
                    buttonsVisible: 10,
                },
                moreParagraph: {
                    buttons: [
                        ...(this.plugins().includes('flite')
                            ? ['flite-toggletracking', 'flite-toggleshow', 'flite-acceptall', 'flite-rejectall', 'flite-acceptone', 'flite-rejectone']
                            : []),
                        ...(this.plugins().includes('lance') ? ['annotate'] : []),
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
            pluginsEnabled: this.plugins(),
            flite: {
                allowQuitWithChanges: true,
            },
            lance: {
                undoPolicy: 'all',
                useTextSelection: 'all',
            },
            events: {
                // SMELL: angular-froala-wysiwyg writes form values into the element's innerHTML until Froala reports initialized.
                // A value that arrives while Froala is still initializing destroys the editing area, so recreate the editor then.
                initialized: () => {
                    if (!(this.elementRef.nativeElement as HTMLElement).querySelector('.fr-element')) {
                        this.recreateEditor();
                        return;
                    }

                    // Froala creates the editor asynchronously, so the status effect may have run before it existed.
                    this.applyDisabledState();
                },
                'flite:init': async (event: any) => {
                    event.flite.addDictionary('it', {});
                    await event.flite.setLanguage(this.translateService.getCurrentLang() || 'de');

                    this.authService.userInfo$
                        .pipe(takeUntilDestroyed(this.dr))
                        .subscribe(userInfo =>
                            event.flite.setUserInfo({id: userInfo.email, name: `${userInfo.firstName ?? ''} ${userInfo.lastName ?? ''}`.trim()})
                        );

                    this.refreshToolbar();
                },
                'lance::init': async (event: any) => {
                    event.lance.addDictionary('it', {});
                    await event.lance.setLanguage(this.translateService.getCurrentLang() || 'de');

                    const container = (this.elementRef.nativeElement as HTMLElement).querySelector('.annotations-container') as HTMLElement;
                    if (container) {
                        const lanceUI = event.lance.App.LANCE.createAnnotationsUI({type: 'aligned'});
                        await lanceUI.init({
                            owner: event.lance.getAnnotations(),
                            generateUI: true,
                            container,
                            resolvedDisplayPolicy: 'fold',
                        });
                    }

                    this.authService.userInfo$.pipe(takeUntilDestroyed(this.dr)).subscribe(userInfo => {
                        const annotations = event.lance.getAnnotations();
                        annotations.addUsers([{id: userInfo.email, name: `${userInfo.firstName ?? ''} ${userInfo.lastName ?? ''}`.trim()}]);
                        annotations.setUserId(userInfo.email);
                    });

                    this.refreshToolbar();
                },
            },
        }));
    }

    ngOnInit() {
        runInInjectionContext(this.injector, () => {
            this.reloadEditor();
            this.monitorControlStatus();
            this.enableOrDisableEditor();
            this.ignoreChangesWithoutUserInteraction();
        });
    }

    // Froala and its plugins rewrite content when they load it, for example Lance renumbers the annotation ids.
    // The directive reports such rewrites as user edits, so keep the control pristine until the user interacts with the editor.
    private ignoreChangesWithoutUserInteraction() {
        const control = this.form.control.get(this.controlName())!;
        const host = this.elementRef.nativeElement as HTMLElement;
        let userInteracted = false;

        const onUserInteraction = () => (userInteracted = true);
        userInteractionEvents.forEach(type => host.addEventListener(type, onUserInteraction, true));
        this.dr.onDestroy(() => userInteractionEvents.forEach(type => host.removeEventListener(type, onUserInteraction, true)));

        control.events
            .pipe(
                filter(event => event instanceof PristineChangeEvent),
                takeUntilDestroyed(this.dr)
            )
            .subscribe(event => {
                if (event.pristine) {
                    userInteracted = false;
                } else if (!userInteracted) {
                    control.markAsPristine();
                }
            });
    }

    private monitorControlStatus() {
        const control = this.form.control.get(this.controlName())!;

        control.events
            .pipe(
                filter(event => event instanceof StatusChangeEvent),
                debounceTime(100),
                takeUntilDestroyed(this.dr)
            )
            .subscribe(event => this.controlStatus.set(event));

        // Froala writes the control from its own DOM events, outside Angular's template listeners.
        // Mark the ancestors for check so that views depending on the form state (dirty, valid, values) are refreshed.
        control.events.pipe(takeUntilDestroyed(this.dr)).subscribe(() => this.cdr.markForCheck());
    }

    private reloadEditor() {
        effect(() => {
            this.options();
            this.language();

            this.recreateEditor();
        });
    }

    private recreateEditor() {
        this.isUpdating.set(true);
        this.cdr.detectChanges();
        this.isUpdating.set(false);
    }

    private enableOrDisableEditor() {
        effect(() => {
            this.controlStatus();
            this.applyDisabledState();

            this.form.control.get(this.controlName())!.updateValueAndValidity();
        });
    }

    private applyDisabledState() {
        const edit = this.editorDirective()?._editor?.edit;
        if (this.form.control.get(this.controlName())!.disabled) {
            edit?.off();
        } else {
            edit?.on();
        }
    }

    private refreshToolbar() {
        const editor = this.editorDirective()?._editor;
        if (editor?.toolbar?.refresh) {
            editor.toolbar.refresh();
        }
    }
}
