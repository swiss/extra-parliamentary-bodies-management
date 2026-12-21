// @vitest-environment node
import {FormControl, Validators} from '@angular/forms';
import {conditionalValidator} from './conditional.validator';

describe('conditionalValidator', () => {
    it('applies the wrapped validator when predicate returns true', () => {
        const control = new FormControl(
            '',
            conditionalValidator(() => true, Validators.required)
        );

        expect(control.errors).toEqual({required: true});
    });

    it('returns null when predicate returns false', () => {
        const control = new FormControl(
            '',
            conditionalValidator(() => false, Validators.required)
        );

        expect(control.errors).toBeNull();
    });

    it('re-evaluates dynamically when predicate state changes', () => {
        let isRequired = false;
        const control = new FormControl(
            '',
            conditionalValidator(() => isRequired, Validators.required)
        );

        expect(control.valid).toBe(true);

        isRequired = true;
        control.updateValueAndValidity();
        expect(control.hasError('required')).toBe(true);

        control.setValue('filled');
        expect(control.valid).toBe(true);
    });
});
