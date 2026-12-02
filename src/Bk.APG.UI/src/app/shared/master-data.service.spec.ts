import {HttpClient, HttpParams} from '@angular/common/http';
import {TestBed} from '@angular/core/testing';
import {TranslateService} from '@ngx-translate/core';
import {of} from 'rxjs';
import {Mocked} from 'vitest';
import {MasterDataService} from './master-data.service';

describe('MasterDataService', () => {
    let service: MasterDataService;

    const httpClientMock = {
        get: vi.fn(() => of([])),
    } as unknown as Mocked<HttpClient>;

    const translateServiceMock = {
        onLangChange: of({lang: 'en'}),
        getCurrentLang: vi.fn(() => 'en'),
    } as unknown as Mocked<TranslateService>;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                {provide: HttpClient, useValue: httpClientMock},
                {provide: TranslateService, useValue: translateServiceMock},
            ],
        });
        service = TestBed.inject(MasterDataService);
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('should get masterdata on language change', () => {
        expect.assertions(1);
        const httpGetSpy = vi.spyOn(httpClientMock, 'get');

        translateServiceMock.onLangChange.subscribe(() => {
            expect(httpGetSpy).toHaveBeenCalledWith('/api/master-data');
        });
    });

    it('should make http call when getOfficeByName is called', () => {
        expect.assertions(2);
        const mockResponse = {
            items: [
                {id: 1, description: 'Office 1'},
                {id: 2, description: 'Office 3'},
            ],
        };
        httpClientMock.get.mockReturnValue(of(mockResponse));

        service.getOfficeByName('myId').subscribe(response => {
            expect(response).toBeTruthy();
        });

        const expectedParams = new HttpParams().set('officeName', 'myId');

        expect(httpClientMock.get).toHaveBeenCalledWith(
            '/api/master-data/offices/search',
            expect.objectContaining({
                params: expectedParams,
            })
        );
    });
});
