import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDatepicker, MatDatepickerModule, MatDatepickerToggle} from '@angular/material/datepicker';
import {MatFormField} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {TranslatePipe, TranslateService} from '@ngx-translate/core';
import {ObHttpApiInterceptorEvents, ObNotificationService, WINDOW} from '@oblique/oblique';
import {ErrorService} from '@shared/error-service.service';
import {DOCUMENT} from '@shared/injection.tokens';
import {MockComponents, MockModule, MockPipe} from 'ng-mocks';
import {of, Subject, throwError} from 'rxjs';
import {Mocked} from 'vitest';
import {DataAnalysisComponent} from './data-analysis.component';
import {DataAnalysisService} from './data-analysis.service';

describe('DataAnalysisComponent', () => {
    let component: DataAnalysisComponent;
    let fixture: ComponentFixture<DataAnalysisComponent>;
    let dataAnalysisServiceMock: Mocked<DataAnalysisService>;
    let interceptorEventsMock: Mocked<ObHttpApiInterceptorEvents>;
    let notificationServiceMock: Mocked<ObNotificationService>;

    beforeEach(async () => {
        const translateServiceMock = {
            getCurrentLang: vi.fn(() => 'en'),
            onLangChange: new Subject(),
        };

        const errorServiceMock = {
            getControlError: vi.fn(),
        };

        dataAnalysisServiceMock = {
            generateExport: vi.fn().mockReturnValue(of(new Blob())),
        } as unknown as Mocked<DataAnalysisService>;

        interceptorEventsMock = {
            deactivateSpinnerOnNextAPICalls: vi.fn(),
            deactivateNotificationOnNextAPICalls: vi.fn(),
        } as unknown as Mocked<ObHttpApiInterceptorEvents>;

        notificationServiceMock = {
            info: vi.fn(),
            success: vi.fn(),
            error: vi.fn(),
        } as unknown as Mocked<ObNotificationService>;

        await TestBed.configureTestingModule({
            imports: [
                DataAnalysisComponent,
                MockModule(MatIconModule),
                MockModule(MatDatepickerModule),
                MockComponents(MatFormField, MatDatepicker, MatDatepickerToggle),
                MockPipe(TranslatePipe),
            ],
            providers: [
                {provide: TranslateService, useValue: translateServiceMock},
                {provide: ErrorService, useValue: errorServiceMock},
                {provide: DataAnalysisService, useValue: dataAnalysisServiceMock},
                {provide: ObHttpApiInterceptorEvents, useValue: interceptorEventsMock},
                {provide: ObNotificationService, useValue: notificationServiceMock},
                {provide: WINDOW, useValue: window},
                {provide: DOCUMENT, useValue: document},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(DataAnalysisComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call dataAnalysisService.generateExport with correct parameters', () => {
        const exportType = 'committee-types';
        const analysisDate = new Date(2024, 0, 1);
        component.dataAnalysisForm.controls.analysisDate.setValue(analysisDate);
        dataAnalysisServiceMock.generateExport = vi.fn().mockReturnValue(of(new Blob()));

        component.generateExport(exportType);

        expect(dataAnalysisServiceMock.generateExport).toHaveBeenCalledWith(exportType, analysisDate);
    });

    it('should show info notification when export starts', () => {
        component.generateExport('committee-types');

        expect(notificationServiceMock.info).toHaveBeenCalledWith(
            expect.objectContaining({
                title: 'dataAnalysis.export.title',
                message: 'dataAnalysis.export.message',
                timeout: 10000,
            })
        );
    });

    it('should show success notification and update successful exports on success', () => {
        const exportType = 'committee-types';

        component.generateExport(exportType);

        expect(notificationServiceMock.success).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'dataAnalysis.export.success',
            })
        );
        expect(component.successfulExports()).toContain(exportType);
    });

    it('should download the file on success', () => {
        const downloadSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

        component.generateExport('committee-types');

        expect(downloadSpy).toHaveBeenCalled();
        downloadSpy.mockRestore();
    });

    it('should show error notification and update failed exports on error', () => {
        const exportType = 'committee-types';

        dataAnalysisServiceMock.generateExport = vi.fn().mockReturnValue(throwError(() => new Error('fail')));

        component.generateExport(exportType);

        expect(notificationServiceMock.error).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'dataAnalysis.export.error',
            })
        );
        expect(component.failedExports()).toContain(exportType);
    });
});
