import {ComponentFixture, TestBed} from '@angular/core/testing';
import {ReactiveFormsModule} from '@angular/forms';
import {MatAutocompleteModule, MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {CommitteeList} from '@api/CommitteeList';
import {TranslatePipe} from '@ngx-translate/core';
import {ObErrorMessagesDirective, ObErrorMessagesModule, ObInputClearModule, ObNotificationService} from '@oblique/oblique';
import {MockComponents, MockDirectives, MockModule, MockPipe} from 'ng-mocks';
import {of, throwError} from 'rxjs';
import {Mock} from 'vitest';
import {CommitteesService} from '../../../committees/committees.service';
import {CommitteeSearchComponent} from './committee-search.component';

describe('CommitteeSearchComponent', () => {
    let component: CommitteeSearchComponent;
    let fixture: ComponentFixture<CommitteeSearchComponent>;

    const notificationServiceMock: Partial<ObNotificationService> = {
        success: vi.fn(),
        error: vi.fn(),
    };

    const committeesServiceMock: Partial<CommitteesService> = {
        getCommitteesByDescription: vi.fn(() => of([])),
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [
                MockPipe(TranslatePipe),
                MockModule(ReactiveFormsModule),
                MockModule(ObErrorMessagesModule),
                MockModule(ObInputClearModule),
                MockComponents(MatFormField),
                MockDirectives(MatInput, MatLabel),
                MockModule(MatAutocompleteModule),
                CommitteeSearchComponent,
            ],
            providers: [
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: CommitteesService, useValue: committeesServiceMock},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(CommitteeSearchComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.clearAllMocks();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should set committee name', () => {
        const newValue = {description: 'committeeTest', id: 'id'} as CommitteeList;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;
        const spy = vi.spyOn(component.updateValidity, 'emit');
        component.setCommitteName(selectedEvent);

        expect(component.committeeSearchForm.controls.description.value).toBe('committeeTest');
        expect(component.committeeSelected()).not.toBeNull();
        expect(component.committeeSelected()?.id).toBe('id');
        expect(component.committeeSelected()?.description).toBe('committeeTest');
        expect(component.filteredOptions()).toHaveLength(0);
        expect(spy).toHaveBeenCalled();
    });

    it('should call service', () => {
        vi.useFakeTimers();
        component.committeeSearchForm.controls.description.setValue('test');

        vi.advanceTimersByTime(500);

        expect(committeesServiceMock.getCommitteesByDescription).toHaveBeenCalledWith('test');
    });

    it('should handle error at search', () => {
        vi.useFakeTimers();
        (committeesServiceMock.getCommitteesByDescription as Mock).mockReturnValue(throwError(() => new Error('Search failed')));

        component.committeeSearchForm.controls.description.setValue('test2');
        vi.advanceTimersByTime(500);

        expect(notificationServiceMock.error).toHaveBeenCalledWith('memberships.search.committee.error');
    });

    it('should set values in control when setCommitteName is called with valid value', () => {
        const newValue = {description: 'committeeTest'} as CommitteeList;
        const selectedEvent: MatAutocompleteSelectedEvent = {
            option: {value: newValue},
        } as MatAutocompleteSelectedEvent;

        component.setCommitteName(selectedEvent);

        expect(component.committeeSearchForm.controls.description.value).toBe('committeeTest');
    });
});

// Parents change the search form directly; the real form field and input must show the resulting error and disabled states.
describe('CommitteeSearchComponent rendering', () => {
    let component: CommitteeSearchComponent;
    let fixture: ComponentFixture<CommitteeSearchComponent>;

    const input = () => fixture.nativeElement.querySelector('input') as HTMLInputElement;
    const formField = () => fixture.nativeElement.querySelector('mat-form-field') as HTMLElement;

    beforeEach(async () => {
        TestBed.configureTestingModule({
            imports: [CommitteeSearchComponent, MockPipe(TranslatePipe), MockDirectives(ObErrorMessagesDirective), MockComponents(MatIcon)],
            providers: [
                {provide: ObNotificationService, useValue: {error: vi.fn()}},
                {provide: CommitteesService, useValue: {getCommitteesByDescription: vi.fn(() => of([]))}},
            ],
        });
        fixture = TestBed.createComponent(CommitteeSearchComponent);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should show the error state of the empty field after markTextBoxAsTouched', async () => {
        expect(formField().classList).not.toContain('mat-form-field-invalid');

        component.markTextBoxAsTouched();
        await fixture.whenStable();

        expect(formField().classList).toContain('mat-form-field-invalid');
    });

    it('should show the disabled state after setTextAndDisable', async () => {
        expect(formField().classList).not.toContain('mat-form-field-disabled');

        component.setTextAndDisable('Kommission');
        await fixture.whenStable();

        expect(formField().classList).toContain('mat-form-field-disabled');
        expect(input().value).toBe('Kommission');
    });
});
