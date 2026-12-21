import {ChangeDetectorRef, Directive, inject} from '@angular/core';
import {outputToObservable, takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {ObPopoverDirective} from '@oblique/oblique';

// The popover also opens and closes on outside clicks and Escape, which are not events of the host's view.
// Without a refresh, an OnPush host keeps a stale aria-expanded binding.
@Directive({selector: '[obPopover][apgRefreshOnPopoverToggle]'})
export class RefreshOnPopoverToggleDirective {
    constructor() {
        const changeDetectorRef = inject(ChangeDetectorRef);
        outputToObservable(inject(ObPopoverDirective).visibilityChange)
            .pipe(takeUntilDestroyed())
            .subscribe(() => changeDetectorRef.markForCheck());
    }
}
