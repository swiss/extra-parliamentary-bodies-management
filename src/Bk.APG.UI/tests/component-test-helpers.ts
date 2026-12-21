import {EnvironmentProviders, Provider, Type} from '@angular/core';
import {TestBed} from '@angular/core/testing';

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
