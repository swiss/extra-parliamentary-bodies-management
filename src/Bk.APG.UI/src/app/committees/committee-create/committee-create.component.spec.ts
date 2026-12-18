import {signal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {By} from '@angular/platform-browser';
import {Router} from '@angular/router';
import {CommitteeCreate} from '@api/CommitteeCreate';
import {TranslatePipe} from '@ngx-translate/core';
import {ObHttpApiInterceptorEvents, ObNotificationService} from '@oblique/oblique';
import {HelpTooltipComponent} from '@shared/help-tooltip/help-tooltip.component';
import {MockComponents, MockPipe} from 'ng-mocks';
import {BehaviorSubject, of, throwError} from 'rxjs';
import {Mock} from 'vitest';
import {CommitteesService} from '../committees.service';
import {CommitteeDataFormComponent} from '../shared/committee-data-form/committee-data-form.component';
import {CommitteeCreateComponent} from './committee-create.component';

describe('CommitteeCreateComponent', () => {
    let component: CommitteeCreateComponent;
    let fixture: ComponentFixture<CommitteeCreateComponent>;
    let committeesServiceMock: Partial<CommitteesService>;
    let routerMock: Partial<Router>;
    let notificationServiceMock: Partial<ObNotificationService>;
    let interceptorEventsMock: Partial<ObHttpApiInterceptorEvents>;
    let reloadSubject: BehaviorSubject<void>;

    beforeEach(async () => {
        reloadSubject = new BehaviorSubject<void>(undefined);
        committeesServiceMock = {
            createCommittee: vi.fn(),
            reload$: reloadSubject,
            getCommitteeForCreate: vi.fn().mockReturnValue(of({})),
        };

        routerMock = {
            navigate: vi.fn().mockResolvedValue(true),
        };
        notificationServiceMock = {
            success: vi.fn(),
            error: vi.fn(),
        };
        interceptorEventsMock = {
            deactivateNotificationOnNextAPICalls: vi.fn(),
        };

        await TestBed.configureTestingModule({
            imports: [
                MockPipe(TranslatePipe, (key: string) => key),
                MockComponents(CommitteeDataFormComponent, HelpTooltipComponent),
                CommitteeCreateComponent,
            ],
            providers: [
                {provide: CommitteesService, useValue: committeesServiceMock},
                {provide: Router, useValue: routerMock},
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: ObHttpApiInterceptorEvents, useValue: interceptorEventsMock},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CommitteeCreateComponent);
        component = fixture.componentInstance;
        // @ts-ignore
        component.form = () => ({
            pristine: true,
        });
        component.committeeToCreate = signal({} as unknown as CommitteeCreate);

        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('save should mark form as touched if invalid', () => {
        // @ts-ignore
        component.form = signal({
            valid: false,
            markAsTouched: vi.fn(),
            reset: vi.fn(),
        });
        component.save();
        expect(component.form().markAsTouched).toHaveBeenCalled();
        expect(committeesServiceMock.createCommittee).not.toHaveBeenCalled();
    });

    it('save should call createCommittee and handle success', async () => {
        // @ts-ignore
        component.form = signal({
            valid: true,
            markAsTouched: vi.fn(),
            reset: vi.fn(),
        });
        (committeesServiceMock.createCommittee as Mock).mockReturnValue(of({id: '1'}));

        const reloadNextSpy = vi.spyOn(reloadSubject, 'next');
        component.save();

        expect(committeesServiceMock.createCommittee).toHaveBeenCalled();
        expect(reloadNextSpy).toHaveBeenCalled();
        expect(routerMock.navigate).toHaveBeenCalledWith(['committees', '1'], {queryParams: {tab: 'data'}, replaceUrl: true});
        await fixture.whenStable();
        expect(notificationServiceMock.success).toHaveBeenCalledWith('committee.details.data.success');
    });

    it('save should handle createCommittee error', () => {
        // @ts-ignore
        component.form = () => ({
            valid: true,
            reset: vi.fn(),
        });
        (committeesServiceMock.createCommittee as Mock).mockReturnValue(throwError(() => new Error('Create failed')));

        component.save();

        expect(committeesServiceMock.createCommittee).toHaveBeenCalled();
        expect(notificationServiceMock.error).toHaveBeenCalledWith('committee.details.data.error');
    });

    it('should show the extra-parliamentary commission abbreviation when the data form reports one', async () => {
        const heading = fixture.nativeElement.querySelector('h2') as HTMLElement;
        const dataForm = fixture.debugElement.query(By.directive(CommitteeDataFormComponent)).componentInstance as CommitteeDataFormComponent;
        expect(heading.textContent).not.toContain('committee.details.extraParliamentaryCommissionAbbreviation');

        dataForm.isExtraParliamentaryCommmission.emit(true);
        await fixture.whenStable();

        expect(heading.textContent).toContain('committee.details.extraParliamentaryCommissionAbbreviation');
    });
});
