import {Component, computed, DestroyRef, OnInit, signal, viewChild, ChangeDetectionStrategy} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {PristineChangeEvent} from '@angular/forms';
import {MatButton} from '@angular/material/button';
import {ActivatedRoute, Router} from '@angular/router';
import {ContactPointUpdate} from '@api/ContactPointUpdate';
import {TranslatePipe} from '@ngx-translate/core';
import {ObHttpApiInterceptorEvents, ObNotificationService, ObButtonDirective} from '@oblique/oblique';
import {CommitteesService} from '../../../../committees/committees.service';
import {CommitteeDetailsService} from '../../committee-details.service';
import {ContactPointFormComponent} from '../contact-point-form/contact-point-form.component';
import {ContactPointsService} from '../contact-points.service';

@Component({
    selector: 'apg-contact-point-edit',
    templateUrl: './contact-point-edit.component.html',
    styleUrl: './contact-point-edit.component.scss',
    providers: [CommitteeDetailsService],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatButton, ObButtonDirective, ContactPointFormComponent, TranslatePipe],
})
export class ContactPointEditComponent implements OnInit {
    readonly contactPointToUpdate = signal<ContactPointUpdate | undefined>(undefined);
    formComponent = viewChild.required(ContactPointFormComponent);
    form = computed(() => this.formComponent().contactPointForm);
    readonly isFormDirty = signal(false);

    isUpdateMode = true;
    isCopyMode = false;
    committeeId = '';
    readonly committeeName = signal('');

    unmodifiedContactPoint!: ContactPointUpdate;

    constructor(
        private readonly route: ActivatedRoute,
        private readonly router: Router,
        private readonly contactPointsService: ContactPointsService,
        private readonly committeeDetailsService: CommitteeDetailsService,
        private readonly notificationService: ObNotificationService,
        private readonly committeesService: CommitteesService,
        private readonly dr: DestroyRef,
        private readonly httpApiInterceptorEvents: ObHttpApiInterceptorEvents
    ) {
        if (this.route.snapshot.url[1]?.path === 'copy') {
            this.isCopyMode = true;
            this.isUpdateMode = false;
        }

        this.contactPointsService.getContactPointForUpdate(this.route.snapshot.params.id).subscribe(contactPointToUpdate => {
            if (this.isCopyMode) {
                contactPointToUpdate.isCopy = true;
            }
            this.contactPointToUpdate.set(contactPointToUpdate);
            this.committeeId = contactPointToUpdate.committeeId;
            this.unmodifiedContactPoint = contactPointToUpdate;

            this.committeesService.getCommitteeDetails(this.committeeId).subscribe(committee => this.committeeName.set(committee.description));
        });
    }

    ngOnInit() {
        this.form()
            .events.pipe(takeUntilDestroyed(this.dr))
            .subscribe(event => {
                if (event instanceof PristineChangeEvent) {
                    this.committeeDetailsService.isContactsFormDirty.set(!event.pristine);
                    this.isFormDirty.set(!event.pristine);
                }
            });
    }

    save() {
        this.contactPointToUpdate.set(this.formComponent().buildContactPointModification() as ContactPointUpdate);
        if (!this.form().valid) {
            this.form().markAsTouched();
            return;
        }

        this.httpApiInterceptorEvents.deactivateNotificationOnNextAPICalls();
        this.contactPointsService.updateContactPoint(this.contactPointToUpdate()!).subscribe({
            next: async () => {
                this.form().reset(this.contactPointToUpdate(), {emitEvent: false});
                this.isFormDirty.set(false);
                this.unmodifiedContactPoint = this.contactPointToUpdate()!;
                this.contactPointsService.reload$.next();

                await this.router.navigate(['committees', this.contactPointToUpdate()!.committeeId], {replaceUrl: true, queryParams: {tab: 'contacts'}});

                return this.notificationService.success('contactPoint.details.data.success');
            },
            error: () => this.notificationService.error('contactPoint.details.data.error'),
        });
    }

    reset() {
        this.form().reset(this.unmodifiedContactPoint, {emitEvent: false});
        this.isFormDirty.set(false);
    }

    async back() {
        await this.router.navigate(['committees', this.contactPointToUpdate()?.committeeId], {replaceUrl: true, queryParams: {tab: 'contacts'}});
    }
}
