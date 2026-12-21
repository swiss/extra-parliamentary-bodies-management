import {AfterViewInit, Component, ElementRef, HostListener, Signal, ViewChild, effect, inject, signal, ChangeDetectionStrategy} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {FormBuilder, FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {MatIconButton} from '@angular/material/button';
import {MatOption} from '@angular/material/core';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatSelect} from '@angular/material/select';
import {MatTooltip} from '@angular/material/tooltip';
import {OpenDataStackDashboard} from '@api/OpenDataStackDashboard';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {map} from 'rxjs';
import {ConfigsService} from '../../configs.service';
import {OpenDataStackService} from './open-data-stack.service';

interface DashboardForm {
    dashboardId: FormControl<string | null>;
}

@Component({
    selector: 'apg-open-data-stack',
    templateUrl: './open-data-stack.component.html',
    styleUrls: ['./open-data-stack.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [ReactiveFormsModule, TranslatePipe, MatFormField, MatLabel, MatSelect, MatOption, MatIconButton, MatIcon, MatTooltip],
})
export class OpenDataStackComponent implements AfterViewInit {
    protected readonly dashboardForm: FormGroup<DashboardForm>;

    protected readonly dashboards = signal<OpenDataStackDashboard[]>([]);
    protected readonly isIframeVisible = signal(false);
    protected readonly isFullscreen = signal(false);

    private readonly configsService = inject(ConfigsService);
    private readonly openDataStackService = inject(OpenDataStackService);
    private readonly formBuilder = inject(FormBuilder);
    private readonly translateService = inject(TranslateService);

    private readonly selectedDashboard: Signal<string | null>;
    private readonly currentLanguage: Signal<string>;
    private readonly canLoadDashboards = signal(false);

    @ViewChild('odsEmbed')
    private readonly iframeRef?: ElementRef<HTMLIFrameElement>;

    @ViewChild('odsContainer')
    private readonly containerRef?: ElementRef<HTMLDivElement>;

    constructor() {
        this.dashboardForm = this.formBuilder.group<DashboardForm>({
            dashboardId: this.formBuilder.control<string | null>(null),
        });

        this.selectedDashboard = toSignal(this.dashboardForm.controls.dashboardId.valueChanges, {initialValue: this.dashboardForm.controls.dashboardId.value});
        this.currentLanguage = toSignal(this.translateService.onLangChange.pipe(map(event => event.lang)), {
            initialValue: this.translateService.getCurrentLang()!,
        });

        effect(() => {
            if (this.selectedDashboard()) {
                this.onDashboardChange();
            }
        });

        effect(() => {
            if (!this.canLoadDashboards()) {
                return;
            }

            // Clear currently displayed dashboard while loading translated dashboard list.
            this.isIframeVisible.set(false);
            this.dashboardForm.controls.dashboardId.setValue(null);
            this.loadDashboards(this.currentLanguage());
        });
    }

    public ngAfterViewInit(): void {
        this.openDataStackService.exchangeToken().subscribe(code => {
            const iframe = this.iframeRef?.nativeElement;
            if (!iframe) {
                return;
            }

            const initialDashboard = `/superset/dashboard/${this.configsService.frontendConfig.openDataStack.initialDashboardId}/?standalone=2`;
            iframe.src = `${this.configsService.frontendConfig.openDataStack.baseUrl}/embedded-analytics/bootstrap/?redirect=${encodeURIComponent(
                initialDashboard
            )}`;

            iframe.onload = () => {
                iframe.contentWindow?.postMessage({type: 'embedded-auth', code}, new URL(this.configsService.frontendConfig.openDataStack.baseUrl).origin);

                // Wait for the auth redirect/reload before loading dashboards.
                iframe.onload = () => {
                    this.canLoadDashboards.set(true);
                    iframe.onload = null;
                };
            };
        });
    }

    protected toggleFullscreen(): void {
        if (document.fullscreenElement) {
            void document.exitFullscreen();
        } else {
            void this.containerRef?.nativeElement.requestFullscreen();
        }
    }

    // Also fires when the user leaves fullscreen with Esc.
    @HostListener('document:fullscreenchange')
    protected onFullscreenChange(): void {
        this.isFullscreen.set(document.fullscreenElement === this.containerRef?.nativeElement);
    }

    private loadDashboards(language: string): void {
        this.openDataStackService.getDashboards(language).subscribe(dashboards => {
            this.dashboards.set(dashboards);
            if (dashboards.length > 0) {
                this.dashboardForm.controls.dashboardId.setValue(dashboards[0].id);
            }
        });
    }

    private onDashboardChange(): void {
        const selectedId = this.selectedDashboard();
        if (!selectedId) {
            return;
        }

        const selectedDashboard = this.dashboards().find(d => d.id === selectedId);
        if (!selectedDashboard) {
            return;
        }

        const iframe = this.iframeRef?.nativeElement;
        if (!iframe) {
            return;
        }

        const dashboardPath = `${this.configsService.frontendConfig.openDataStack.baseUrl}${selectedDashboard.embedRedirect}`;
        iframe.src = dashboardPath;
        this.isIframeVisible.set(true);
    }
}
