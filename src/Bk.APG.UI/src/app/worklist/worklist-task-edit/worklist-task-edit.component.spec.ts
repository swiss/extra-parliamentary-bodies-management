import {provideHttpClient, withXhr} from '@angular/common/http';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideNativeDateAdapter} from '@angular/material/core';
import {ActivatedRoute, Router} from '@angular/router';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObMatErrorDirective, ObNotificationService, ObUnsavedChangesDirective} from '@oblique/oblique';
import {MockDirectives, MockPipe} from 'ng-mocks';
import {of} from 'rxjs';
import {Mocked} from 'vitest';
import {WorklistService} from '../worklist.service';
import {WorklistTaskEditComponent} from './worklist-task-edit.component';

describe('WorklistTaskEditComponent', () => {
    let component: WorklistTaskEditComponent;
    let fixture: ComponentFixture<WorklistTaskEditComponent>;

    let routerSpy: Mocked<Router>;
    let notificationServiceSpy: Mocked<ObNotificationService>;
    let worklistServiceSpy: Mocked<WorklistService>;
    let activatedRouteSpy: Partial<ActivatedRoute>;

    const translateServiceMock = {
        getCurrentLang: vi.fn(() => 'de'),
        use: vi.fn(),
        onLangChange: of({lang: 'en'}),
    };

    beforeEach(async () => {
        routerSpy = {navigate: vi.fn()} as unknown as Mocked<Router>;
        notificationServiceSpy = {
            success: vi.fn(),
            error: vi.fn(),
        } as unknown as Mocked<ObNotificationService>;
        worklistServiceSpy = {
            getWorklistTaskForUpdate: vi.fn().mockReturnValue(of()),
            update: vi.fn().mockReturnValue(of({})),
        } as unknown as Mocked<WorklistService>;
        activatedRouteSpy = {
            snapshot: {
                params: {
                    id: 'test-id',
                },
            } as any,
        };

        await TestBed.configureTestingModule({
            imports: [WorklistTaskEditComponent, MockPipe(TranslatePipe), MockDirectives(ObUnsavedChangesDirective, ObMatErrorDirective)],
            providers: [
                {provide: Router, useValue: routerSpy},
                {provide: ObNotificationService, useValue: notificationServiceSpy},
                {provide: WorklistService, useValue: worklistServiceSpy},
                {provide: ActivatedRoute, useValue: activatedRouteSpy},
                {provide: TranslateService, useValue: translateServiceMock},
                provideNativeDateAdapter(),
                provideHttpClient(withXhr()),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(WorklistTaskEditComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    describe('save', () => {
        it('should navigate to worklist and show success notification when form is valid', () => {
            component.form.controls.dueDate.setValue(new Date());
            component.save();
            expect(routerSpy.navigate).toHaveBeenCalledWith(['/worklist']);
            expect(notificationServiceSpy.success).toHaveBeenCalledWith('worklist.task.edit.success');
        });

        it('should mark form as touched when form is invalid', () => {
            component.form.controls.dueDate.setValue(undefined);
            component.save();
            expect(component.form.touched).toBeTruthy();
            expect(routerSpy.navigate).not.toHaveBeenCalled();
        });
    });

    it('should navigate to worklist when close is called', () => {
        component.close();
        expect(routerSpy.navigate).toHaveBeenCalledWith(['/worklist']);
    });
});
