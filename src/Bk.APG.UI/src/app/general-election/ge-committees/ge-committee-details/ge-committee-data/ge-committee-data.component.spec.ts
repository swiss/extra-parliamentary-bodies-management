import {signal, WritableSignal} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ControlEvent, FormGroup, PristineChangeEvent} from '@angular/forms';
import {MatDialog, MatDialogRef} from '@angular/material/dialog';
import {ActivatedRoute, ActivatedRouteSnapshot, Router} from '@angular/router';
import {GeneralElectionCommitteeDetails} from '@api/GeneralElectionCommitteeDetails';
import {GeneralElectionCommitteeUpdate} from '@api/GeneralElectionCommitteeUpdate';
import {TranslateService} from '@ngx-translate/core';
import {ObNotificationService} from '@oblique/oblique';
import {ConfirmDialogComponent} from '@shared/confirm-dialog/confirm-dialog.component';
import {EntityAuditLogService} from '@shared/entity-audit-log/entity-audit-log.service';
import {of, Subject, throwError} from 'rxjs';
import {Mock} from 'vitest';
import {GeneralElectionCommitteeDetailsService} from '../ge-committee-details.service';
import {GeneralElectionCommitteeDataComponent} from './ge-committee-data.component';
import {GeneralElectionCommitteeDataService} from './ge-committee-data.service';
import {ReadyForProposalForwardDialogComponent} from './ready-for-proposal-forward-dialog/ready-for-proposal-forward-dialog.component';

describe('GeneralElectionCommitteeDataComponent', () => {
    let component: GeneralElectionCommitteeDataComponent;
    let fixture: ComponentFixture<GeneralElectionCommitteeDataComponent>;
    let dataServiceMock: {
        getGeneralElectionCommitteeForUpdate: Mock;
        updateGeneralElectionCommittee: Mock;
        finalizeReadyForProposal: Mock;
    };
    let detailsServiceMock: {
        committeeDetails: WritableSignal<GeneralElectionCommitteeDetails | undefined>;
        isDataFormDirty: WritableSignal<boolean>;
        reload$: Subject<void>;
    };
    let entityAuditLogReload$: Subject<void>;
    let formEvents$: Subject<ControlEvent>;
    let formMock: {
        pristine: boolean;
        valid: boolean;
        events: ReturnType<Subject<ControlEvent>['asObservable']>;
        reset: Mock;
        markAsTouched: Mock;
    };
    let buildCommitteeModificationMock: Mock;
    let routerMock: {navigate: Mock};
    let notificationServiceMock: {success: Mock; warning: Mock; error: Mock};
    let dialogMock: {open: Mock};

    const committeeData = {id: 'ge-123', descriptionGerman: 'Gremium'} as GeneralElectionCommitteeUpdate;

    beforeEach(() => {
        entityAuditLogReload$ = new Subject<void>();
        formEvents$ = new Subject<ControlEvent>();
        formMock = {
            pristine: true,
            valid: true,
            events: formEvents$.asObservable(),
            reset: vi.fn(),
            markAsTouched: vi.fn(),
        };
        buildCommitteeModificationMock = vi.fn().mockReturnValue(committeeData);

        dataServiceMock = {
            getGeneralElectionCommitteeForUpdate: vi.fn().mockReturnValue(of(committeeData)),
            updateGeneralElectionCommittee: vi.fn().mockReturnValue(of(undefined)),
            finalizeReadyForProposal: vi.fn().mockReturnValue(of({allValidationsPassed: true})),
        };
        detailsServiceMock = {
            committeeDetails: signal<GeneralElectionCommitteeDetails | undefined>({
                readyForProposalAssignedTo: 'EDA',
                canForwardReadyForProposal: true,
                canFinalizeReadyForProposal: true,
                isReadyForProposalForCurrentRole: true,
                isReadyForProposalFinalized: false,
                isFederalCouncilProposalDirty: true,
            } as GeneralElectionCommitteeDetails),
            isDataFormDirty: signal(false),
            reload$: new Subject<void>(),
        };
        routerMock = {navigate: vi.fn().mockResolvedValue(true)};
        notificationServiceMock = {success: vi.fn(), warning: vi.fn(), error: vi.fn()};
        dialogMock = {open: vi.fn()};

        TestBed.configureTestingModule({
            imports: [GeneralElectionCommitteeDataComponent],
            providers: [
                {provide: GeneralElectionCommitteeDataService, useValue: dataServiceMock},
                {provide: GeneralElectionCommitteeDetailsService, useValue: detailsServiceMock},
                {provide: Router, useValue: routerMock},
                {
                    provide: ActivatedRoute,
                    useValue: {snapshot: {params: {id: 'ge-123'}} as unknown as ActivatedRouteSnapshot},
                },
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: TranslateService, useValue: {instant: vi.fn((key: string) => key)}},
                {provide: EntityAuditLogService, useValue: {reload$: entityAuditLogReload$}},
                {provide: MatDialog, useValue: dialogMock},
            ],
        }).overrideComponent(GeneralElectionCommitteeDataComponent, {
            set: {template: '', imports: []},
        });

        fixture = TestBed.createComponent(GeneralElectionCommitteeDataComponent);
        component = fixture.componentInstance;
        Object.defineProperty(component, 'formComponent', {
            value: () => ({
                committeeForm: formMock as unknown as FormGroup,
                buildCommitteeModification: buildCommitteeModificationMock,
            }),
            configurable: true,
        });
        detailsServiceMock.reload$.next();
        fixture.detectChanges();
    });

    it('loads committee data on reload$ and resets the form', () => {
        expect(dataServiceMock.getGeneralElectionCommitteeForUpdate).toHaveBeenCalledWith('ge-123');
        expect(component.committeeUpdate()).toEqual(committeeData);
        expect(formMock.reset).toHaveBeenCalledWith(committeeData);
    });

    it('exposes ready-for-proposal computed signals from committeeDetails', () => {
        expect(component.readyForProposalAssignedTo()).toBe('EDA');
        expect(component.canForwardReadyForProposal()).toBe(true);
        expect(component.canFinalizeReadyForProposal()).toBe(true);
        expect(component.isReadyForProposalForCurrentRole()).toBe(true);
        expect(component.isReadyForProposalFinalized()).toBe(false);
        expect(component.isFederalCouncilProposalDirty()).toBe(true);
    });

    it('tracks form dirty state via PristineChangeEvent', () => {
        formEvents$.next(new PristineChangeEvent(false, formMock as unknown as FormGroup));
        expect(detailsServiceMock.isDataFormDirty()).toBe(true);

        formEvents$.next(new PristineChangeEvent(true, formMock as unknown as FormGroup));
        expect(detailsServiceMock.isDataFormDirty()).toBe(false);
    });

    it('opens the forward dialog with committeeId', () => {
        component.openForwardDialog();

        expect(dialogMock.open).toHaveBeenCalledWith(ReadyForProposalForwardDialogComponent, expect.objectContaining({data: {committeeId: 'ge-123'}}));
    });

    it('finalizes ready for proposal when confirmed and validations pass', () => {
        const auditReloadSpy = vi.spyOn(entityAuditLogReload$, 'next');
        dialogMock.open.mockReturnValue({afterClosed: () => of(true)} as Partial<MatDialogRef<ConfirmDialogComponent>>);

        component.finalizeReadyForProposal();

        expect(dataServiceMock.finalizeReadyForProposal).toHaveBeenCalledWith('ge-123');
        expect(auditReloadSpy).toHaveBeenCalledTimes(1);
        expect(notificationServiceMock.success).toHaveBeenCalledWith('generalElection.committee.data.readyForProposal.finalize.success');
    });

    it('shows warning notification when finalize validations do not pass', () => {
        dataServiceMock.finalizeReadyForProposal.mockReturnValue(of({allValidationsPassed: false}));
        dialogMock.open.mockReturnValue({afterClosed: () => of(true)} as Partial<MatDialogRef<ConfirmDialogComponent>>);

        component.finalizeReadyForProposal();

        expect(notificationServiceMock.warning).toHaveBeenCalledWith('generalElection.committee.data.readyForProposal.finalize.openTasksHint');
        expect(notificationServiceMock.success).not.toHaveBeenCalled();
    });

    it('does not finalize when confirmation dialog is cancelled', () => {
        dialogMock.open.mockReturnValue({afterClosed: () => of(false)} as Partial<MatDialogRef<ConfirmDialogComponent>>);

        component.finalizeReadyForProposal();

        expect(dataServiceMock.finalizeReadyForProposal).not.toHaveBeenCalled();
    });

    it('shows error notification when finalize fails', () => {
        dataServiceMock.finalizeReadyForProposal.mockReturnValue(throwError(() => new Error('boom')));
        dialogMock.open.mockReturnValue({afterClosed: () => of(true)} as Partial<MatDialogRef<ConfirmDialogComponent>>);

        component.finalizeReadyForProposal();

        expect(notificationServiceMock.error).toHaveBeenCalledWith('generalElection.committee.data.readyForProposal.finalize.error');
    });

    it('marks form as touched and skips save when form is invalid', () => {
        formMock.valid = false;

        component.save();

        expect(formMock.markAsTouched).toHaveBeenCalledTimes(1);
        expect(dataServiceMock.updateGeneralElectionCommittee).not.toHaveBeenCalled();
    });

    it('saves, reloads, navigates, and notifies on valid save', async () => {
        const auditReloadSpy = vi.spyOn(entityAuditLogReload$, 'next');

        component.save();
        await fixture.whenStable();

        expect(dataServiceMock.updateGeneralElectionCommittee).toHaveBeenCalledWith(committeeData);
        expect(auditReloadSpy).toHaveBeenCalledTimes(1);
        expect(routerMock.navigate).toHaveBeenCalledWith([]);
        expect(notificationServiceMock.success).toHaveBeenCalledWith('generalElection.committee.details.data.success');
    });

    it('shows error notification when save fails', () => {
        dataServiceMock.updateGeneralElectionCommittee.mockReturnValue(throwError(() => new Error('save failed')));

        component.save();

        expect(notificationServiceMock.error).toHaveBeenCalledWith('generalElection.committee.details.data.error');
    });

    it('resets form back to unmodified committee data', () => {
        formMock.reset.mockClear();

        component.reset();

        expect(formMock.reset).toHaveBeenCalledWith(committeeData);
    });
});
