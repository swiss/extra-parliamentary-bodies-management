import {HttpClient} from '@angular/common/http';
import {TestBed} from '@angular/core/testing';
import {of} from 'rxjs';
import {Mocked} from 'vitest';
import {OnlinePublicationService} from './online-publication.service';

describe('OnlinePublicationService', () => {
    let service: OnlinePublicationService;

    const httpClientMock = {
        get: vi.fn(() => of()),
        put: vi.fn(() => of()),
    } as unknown as Mocked<HttpClient>;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = new OnlinePublicationService(httpClientMock);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get general settings value', async () => {
        httpClientMock.get.mockReturnValue(of(true));
        const response = await service.getOgdExportSetting();

        expect(response).toBeTruthy();

        expect(httpClientMock.get).toHaveBeenCalledWith('/api/apg-general-settings');
    });

    it('should update general settings value', () => {
        service.setOgdExportSetting(true);

        expect(httpClientMock.put).toHaveBeenCalledWith('/api/apg-general-settings', true);
    });
});
