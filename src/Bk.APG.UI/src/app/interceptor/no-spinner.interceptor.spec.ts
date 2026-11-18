import {HttpHandler, HttpRequest} from '@angular/common/http';
import {ObHttpApiInterceptorEvents} from '@oblique/oblique';
import {of} from 'rxjs';
import {NoSpinnerInterceptor, withoutSpinner} from './no-spinner.interceptor';

describe('NoSpinnerInterceptor', () => {
    const httpApiInterceptorEventsMock = {deactivateSpinnerOnNextAPICalls: jest.fn()};
    const next = {handle: jest.fn(() => of())} as unknown as HttpHandler;
    const interceptor = new NoSpinnerInterceptor(httpApiInterceptorEventsMock as unknown as ObHttpApiInterceptorEvents);

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should deactivate the spinner for requests without spinner', () => {
        const request = new HttpRequest('GET', '/api/persons/get-by-name', {context: withoutSpinner()});

        interceptor.intercept(request, next);

        expect(httpApiInterceptorEventsMock.deactivateSpinnerOnNextAPICalls).toHaveBeenCalledTimes(1);
        expect(next.handle).toHaveBeenCalledWith(request);
    });

    it('should keep the spinner for other requests', () => {
        const request = new HttpRequest('GET', '/api/persons');

        interceptor.intercept(request, next);

        expect(httpApiInterceptorEventsMock.deactivateSpinnerOnNextAPICalls).not.toHaveBeenCalled();
        expect(next.handle).toHaveBeenCalledWith(request);
    });
});
