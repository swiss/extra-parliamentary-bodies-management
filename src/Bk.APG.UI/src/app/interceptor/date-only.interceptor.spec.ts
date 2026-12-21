// @vitest-environment node
import {HttpEvent, HttpRequest, HttpResponse} from '@angular/common/http';
import {lastValueFrom, of} from 'rxjs';
import {DateOnlyInterceptor} from './date-only.interceptor';

describe('DateOnlyInterceptor', () => {
    let interceptor: DateOnlyInterceptor;

    const nextMock = {
        handle: vi.fn(),
    };

    beforeEach(() => {
        interceptor = new DateOnlyInterceptor();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it('should be created', () => {
        expect(interceptor).toBeTruthy();
    });

    it('should convert outgoing Date objects to DateOnly strings', async () => {
        const testDate = new Date(2024, 0, 15); // Jan 15, 2024
        const body = {
            beginDate: testDate,
            endDate: new Date(2024, 11, 31),
            nested: {
                someDate: new Date(2023, 5, 10),
            },
        };

        const request = new HttpRequest('POST', '/api/test', body);
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: {}})));

        await lastValueFrom(interceptor.intercept(request, nextMock));

        const capturedRequest = nextMock.handle.mock.calls[0][0] as HttpRequest<unknown>;
        expect(capturedRequest.body).toEqual({
            beginDate: '2024-01-15',
            endDate: '2024-12-31',
            nested: {
                someDate: '2023-06-10',
            },
        });
    });

    it('should convert incoming DateOnly strings to Date objects', async () => {
        const responseBody = {
            beginDate: '2024-01-15',
            endDate: '2024-12-31',
            nested: {
                someDate: '2023-06-10',
            },
            // Should not convert datetime strings
            created: '2024-01-15T10:30:00Z',
        };

        const request = new HttpRequest('GET', '/api/test');
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: responseBody})));

        const event: HttpEvent<unknown> = await lastValueFrom(interceptor.intercept(request, nextMock));

        expect(event).toBeInstanceOf(HttpResponse);
        const body = (event as HttpResponse<unknown>).body as Record<string, unknown>;
        expect(body.beginDate).toBeInstanceOf(Date);
        expect(body.endDate).toBeInstanceOf(Date);
        expect((body.beginDate as Date).getFullYear()).toBe(2024);
        expect((body.beginDate as Date).getMonth()).toBe(0); // January
        expect((body.beginDate as Date).getDate()).toBe(15);
        // Should leave datetime strings alone
        expect(body.created).toBe('2024-01-15T10:30:00Z');
    });

    it('should handle arrays', async () => {
        const body = {
            dates: [new Date(2024, 0, 1), new Date(2024, 0, 2)],
        };

        const request = new HttpRequest('POST', '/api/test', body);
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: {}})));

        await lastValueFrom(interceptor.intercept(request, nextMock));

        const capturedRequest = nextMock.handle.mock.calls[0][0] as HttpRequest<unknown>;
        expect(capturedRequest.body).toEqual({
            dates: ['2024-01-01', '2024-01-02'],
        });
    });

    it('should handle null and undefined values', async () => {
        const body = {
            beginDate: null,
            endDate: undefined,
            someString: 'test',
        };

        const request = new HttpRequest('POST', '/api/test', body);
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: {}})));

        await lastValueFrom(interceptor.intercept(request, nextMock));

        const capturedRequest = nextMock.handle.mock.calls[0][0] as HttpRequest<unknown>;
        expect(capturedRequest.body).toEqual({
            beginDate: null,
            endDate: undefined,
            someString: 'test',
        });
    });

    it('should skip date conversion for FormData requests', async () => {
        const formData = new FormData();
        const testDate = new Date(2024, 0, 15);
        formData.append('beginDate', testDate.toISOString());
        formData.append('someText', 'test value');

        const request = new HttpRequest('POST', '/api/test', formData);
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: {}})));

        await lastValueFrom(interceptor.intercept(request, nextMock));

        const capturedRequest = nextMock.handle.mock.calls[0][0] as HttpRequest<unknown>;
        // FormData should be passed through unchanged
        expect(capturedRequest.body).toBeInstanceOf(FormData);
        expect(capturedRequest.body).toBe(formData);
    });

    it('should not modify FormData body', async () => {
        const formData = new FormData();
        formData.append('id', '123');
        formData.append('name', 'test');

        const request = new HttpRequest('POST', '/api/upload', formData);
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: {}})));

        await lastValueFrom(interceptor.intercept(request, nextMock));

        const capturedRequest = nextMock.handle.mock.calls[0][0] as HttpRequest<unknown>;
        expect(capturedRequest.body).toBe(formData);
        expect(capturedRequest.body).toBeInstanceOf(FormData);
    });

    it('should not modify Blob responses', async () => {
        const blobData = new Blob(['test file content'], {type: 'application/pdf'});
        const request = new HttpRequest('GET', '/api/download');
        nextMock.handle.mockReturnValue(of(new HttpResponse({body: blobData})));

        const event: HttpEvent<unknown> = await lastValueFrom(interceptor.intercept(request, nextMock));

        expect(event).toBeInstanceOf(HttpResponse);
        expect((event as HttpResponse<unknown>).body).toBeInstanceOf(Blob);
        expect((event as HttpResponse<unknown>).body).toBe(blobData);
    });
});
