import {provideHttpClient, withInterceptorsFromDi} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {TestBed} from '@angular/core/testing';
import {ConfigsService} from './configs.service';

describe('ConfigsService', () => {
    let service: ConfigsService;
    let httpMock: HttpTestingController;

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(withInterceptorsFromDi()), provideHttpClientTesting()],
        });
        service = TestBed.inject(ConfigsService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should get the froala key from the froala config endpoint', () => {
        let key: string | undefined;
        service.getFroalaKey().subscribe(result => (key = result));

        const req = httpMock.expectOne('/api/configs/froala');
        expect(req.request.method).toBe('GET');
        req.flush({key: 'froala-key'});

        expect(key).toBe('froala-key');
    });

    it('should request the froala key only once', () => {
        const keys: string[] = [];
        service.getFroalaKey().subscribe(result => keys.push(result));
        httpMock.expectOne('/api/configs/froala').flush({key: 'froala-key'});

        service.getFroalaKey().subscribe(result => keys.push(result));

        httpMock.expectNone('/api/configs/froala');
        expect(keys).toStrictEqual(['froala-key', 'froala-key']);
    });

    it('should request the froala key again after a failed request', () => {
        service.getFroalaKey().subscribe({error: () => undefined});
        httpMock.expectOne('/api/configs/froala').flush('forbidden', {status: 403, statusText: 'Forbidden'});

        let key: string | undefined;
        service.getFroalaKey().subscribe(result => (key = result));
        httpMock.expectOne('/api/configs/froala').flush({key: 'froala-key'});

        expect(key).toBe('froala-key');
    });
});
