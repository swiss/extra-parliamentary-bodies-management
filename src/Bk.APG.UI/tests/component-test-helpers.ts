import {Component, EnvironmentProviders, input, Provider, Type} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {AbstractControl, FormControlDirective} from '@angular/forms';
import {By} from '@angular/platform-browser';

export function configureLogicOnlyComponent<T>(component: Type<T>, providers: (Provider | EnvironmentProviders)[] = []): void {
    TestBed.configureTestingModule({
        imports: [component],
        providers,
    }).overrideComponent(component, {
        set: {template: '', imports: []},
    });
}

// SMELL: Overwriting a viewChild signal property via Object.defineProperty couples tests to
// Angular's viewChild field wiring. Used only in logic-only specs whose template is emptied
// with configureLogicOnlyComponent(...) to avoid full Material/Oblique rendering.
export function stubViewChild<TComponent extends object, TKey extends keyof TComponent>(
    component: TComponent,
    propertyName: TKey,
    stub: unknown
): void {
    Object.defineProperty(component, propertyName, {
        value: () => stub,
        configurable: true,
    });
}

// Rendered tests: Material shows the error and disabled states on the mat-form-field; the input's aria-invalid stays null while a required input is empty.
export function formFieldOf(fixture: ComponentFixture<unknown>, control: AbstractControl): HTMLElement {
    return fixture.debugElement
        .queryAll(By.directive(FormControlDirective))
        .find(element => element.injector.get(FormControlDirective).form === control)!
        .nativeElement.closest('mat-form-field');
}

// Rendered tests: the real editor needs Froala and its own services (FroalaService, AuthService, ConfigsService),
// while the form tests only check what the form renders around it, such as the error below the editor.
@Component({selector: 'apg-rich-text-editor', template: ''})
export class RichTextEditorStubComponent {
    readonly title = input<string>();
    readonly controlName = input<string>();
    readonly helpTooltipTexts = input<string[]>();
    readonly plugins = input<string[]>();
}

// Rendered tests: the label in the message tells which field's error is shown.
export const labelledErrorServiceStub = {
    getControlError: (errors: object | null, label: string) => (errors ? `${label}: ${Object.keys(errors)[0]}` : ''),
};

// Rendered tests: fakes only the clock of RxJS debounceTime (setInterval, Date). Angular's change detection keeps the real
// setTimeout, so fixture.whenStable() still settles. Advance with vi.advanceTimersByTimeAsync and restore with vi.useRealTimers().
export function useFakeDebounceTimers(): void {
    vi.useFakeTimers({toFake: ['setInterval', 'clearInterval', 'Date']});
}
