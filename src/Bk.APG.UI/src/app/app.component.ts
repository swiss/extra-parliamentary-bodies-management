import {afterNextRender, Component, computed, effect, Injector, OnInit, signal, ChangeDetectionStrategy} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {MatAnchor, MatIconButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatTooltip} from '@angular/material/tooltip';
import {LangChangeEvent, TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObHttpApiInterceptorConfig, ObINavigationLink, ObMasterLayoutConfig, ObMasterLayoutModule} from '@oblique/oblique';
import {FroalaService} from '@shared/froala.service';
import {AuthService} from './auth/auth.service';
import {Role} from './auth/Role';
import {ConfigsService} from './configs.service';
import {GeneralElectionToggleComponent} from './general-election/ge-toggle/ge-toggle.component';
import {GeneralElectionService} from './general-election/general-election.service';
import {InformationService} from './information.service';

@Component({
    selector: 'apg-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [TranslatePipe, MatTooltip, MatIcon, ObMasterLayoutModule, MatAnchor, MatIconButton, GeneralElectionToggleComponent],
})
export class AppComponent implements OnInit {
    readonly myAccountHref: string;
    readonly manualHref: string;
    readonly isAuthenticated = signal<boolean | undefined>(undefined);
    readonly userName = signal<string>('');
    readonly currentYear = signal<number>(new Date().getFullYear());
    readonly applicationVersion = this.infoService.applicationVersion;

    readonly roles = toSignal(this.authService.roles$, {initialValue: []});
    readonly navigation = computed<ObINavigationLink[]>(
        () => {
            const navigationLinks: ObINavigationLink[] = [
                {
                    id: 'worklist',
                    url: 'worklist',
                    label: 'navigation.worklist',
                    isExternal: false,
                },
                {
                    id: 'persons',
                    url: 'persons',
                    label: 'navigation.persons',
                    isExternal: false,
                },
                {
                    id: 'committees',
                    url: this.generalElectionService.isGeneralElectionEnabled() ? 'general-election/committees' : 'committees',
                    label: 'navigation.committees',
                    isExternal: false,
                },
                {
                    id: 'exports',
                    url: this.generalElectionService.isGeneralElectionEnabled() ? 'general-election/exports' : 'exports',
                    label: 'navigation.exports',
                    isExternal: false,
                    children: [
                        {
                            id: 'requestsAndReports',
                            url: 'requestsAndReports',
                            label: 'navigation.exports.requestsAndReports',
                            isExternal: false,
                        },
                    ],
                },
            ];

            const exports = navigationLinks.find(link => link.id === 'exports');
            // the general election has no data analysis and data exports
            if (!this.generalElectionService.isGeneralElectionEnabled()) {
                exports!.children!.unshift({
                    id: 'data-analysis',
                    url: 'data-analysis',
                    label: 'navigation.exports.dataAnalysis',
                    isExternal: false,
                });
                exports!.children!.push({
                    id: 'data',
                    url: 'data',
                    label: 'navigation.exports.data',
                    isExternal: false,
                });
            }

            if (this.generalElectionService.isGeneralElectionEnabled() && (this.roles().includes(Role.Department) || this.roles().includes(Role.Admin))) {
                exports!.children!.push({
                    id: 'formLetters',
                    url: 'formLetters',
                    label: 'navigation.exports.formLetters',
                    isExternal: false,
                });
            }

            if (this.roles().includes(Role.Admin) || this.roles().includes(Role.Department)) {
                const children = [];

                if (this.roles().includes(Role.Admin)) {
                    children.push({url: 'committeeTypes', label: 'navigation.administration.committeeTypes'});
                }

                if (this.roles().includes(Role.Admin) || this.roles().includes(Role.Department)) {
                    children.push({url: 'generalMeasures', label: 'navigation.administration.generalMeasures'});
                }

                if (this.roles().includes(Role.Admin)) {
                    children.push({url: 'onlinePublication', label: 'navigation.administration.onlinePublication'});
                }

                navigationLinks.push({
                    id: 'administration',
                    url: 'administration',
                    label: 'navigation.administration',
                    isExternal: false,
                    children,
                });
            }

            return navigationLinks;
        },
        // Oblique re-creates the whole navigation for every new links array (NG0956), so only emit one when the links change.
        {equal: (previous, current) => JSON.stringify(previous) === JSON.stringify(current)}
    );
    private readonly languageChange = toSignal(this.translateService.onLangChange, {
        initialValue: {lang: this.translateService.getCurrentLang()} as LangChangeEvent,
    });

    constructor(
        private readonly config: ObMasterLayoutConfig,
        private readonly infoService: InformationService,
        private readonly authService: AuthService,
        readonly configsService: ConfigsService,
        readonly httpApiInterceptorConfig: ObHttpApiInterceptorConfig,
        protected readonly generalElectionService: GeneralElectionService,
        private readonly froalaService: FroalaService,
        private readonly translateService: TranslateService,
        private readonly injector: Injector
    ) {
        this.myAccountHref = configsService.frontendConfig.eiamMyAccountUrl;
        this.manualHref = configsService.frontendConfig.manualUrl;
        this.authService.isAuthenticated$.subscribe(value => this.isAuthenticated.set(value));
        this.authService.userName$.subscribe(value => this.userName.set(value));
        config.homePageRoute = '/';
        httpApiInterceptorConfig.timeout = 180000;
        // SMELL: Oblique 16 workaround, the master layout's spinner registers its channel only on the first render,
        // so the spinner is disabled in main.ts until then
        afterNextRender(() => (httpApiInterceptorConfig.api.spinner = true));
        config.header.isSmall = true;
        config.header.isSticky = true;
        config.footer.isSticky = true;
    }

    async ngOnInit(): Promise<void> {
        effect(
            () => {
                this.languageChange();
                void this.froalaService.initializePlugins();
            },
            {injector: this.injector}
        );

        this.initializeScrollToTop();
    }

    logout(): void {
        this.authService.logout();
    }

    // Oblique scroll to top fix for tables and tabs
    private initializeScrollToTop(): void {
        const hasTabs = !!document?.querySelector('mat-tab-group');

        if (hasTabs) {
            this.setupTabScrolling();
        } else {
            this.addScrollTarget(document?.querySelector('main'));
        }

        this.setupScrollButton();
        this.observeTabChanges();
    }

    private addScrollTarget(container: Element | null): void {
        if (container && !container.querySelector('h1.scroll-target')) {
            const h1 = document.createElement('h1');
            h1.className = 'scroll-target';
            h1.style.cssText = 'position: absolute; top: 0; left: 0;';
            container.insertBefore(h1, container.firstChild);
        }
    }

    private setupTabScrolling(): void {
        document?.querySelectorAll('.mat-mdc-tab-body-content').forEach(content => {
            if (!content.hasAttribute('data-scroll-listener')) {
                content.setAttribute('data-scroll-listener', 'true');
                content.addEventListener('scroll', () => {
                    document.querySelector('.ob-master-layout')?.classList.toggle('ob-master-layout-scrolling', (content as HTMLElement).scrollTop > 0);
                });
                this.addScrollTarget(content);
            }
        });
    }

    private observeTabChanges(): void {
        new MutationObserver(() => this.setupTabScrolling()).observe(document.body, {childList: true, subtree: true});
    }

    private setupScrollButton(): void {
        const button = document.querySelector('.ob-top-control-btn');
        if (button && !button.hasAttribute('data-custom-handler')) {
            button.setAttribute('data-custom-handler', 'true');
            button.addEventListener(
                'click',
                e => {
                    e.stopPropagation();
                    const activeTab = document.querySelector('.mat-mdc-tab-body-active .mat-mdc-tab-body-content');
                    // Oblique 16 scrolls .ob-fixed-scroll-wrapper (sticky header and footer), no longer main
                    const scrollTarget = (activeTab || document.querySelector('.ob-fixed-scroll-wrapper') || document.querySelector('main')) as HTMLElement;
                    scrollTarget?.scrollTo({top: 0, behavior: 'smooth'});
                },
                true
            );
        }
    }
}
