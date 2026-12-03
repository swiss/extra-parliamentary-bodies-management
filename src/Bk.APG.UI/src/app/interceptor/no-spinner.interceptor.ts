import {HttpContext, HttpContextToken, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ObHttpApiInterceptorEvents} from '@oblique/oblique';
import {Observable} from 'rxjs';

export const NO_SPINNER = new HttpContextToken<boolean>(() => false);

/** For requests sent while the user types (search suggestions): the spinner makes the page inert and drops keystrokes. */
export const withoutSpinner = (): HttpContext => new HttpContext().set(NO_SPINNER, true);

/**
 * Must be registered directly before the ObHttpApiInterceptor: it intercepts requests synchronously,
 * so the deactivation applies to exactly this request.
 */
@Injectable()
export class NoSpinnerInterceptor implements HttpInterceptor {
    constructor(private readonly httpApiInterceptorEvents: ObHttpApiInterceptorEvents) {}

    intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
        if (request.context.get(NO_SPINNER)) {
            this.httpApiInterceptorEvents.deactivateSpinnerOnNextAPICalls();
        }
        return next.handle(request);
    }
}
