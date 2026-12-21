// @vitest-environment node
import {FormControl, FormGroup} from '@angular/forms';
import {multiPercentageSumValidator} from './multiPercentageSum.validator';

describe('multiPercentageSumValidator', () => {
    const createGroup = (values: Record<string, unknown>) => new FormGroup(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, new FormControl(v)])));

    it('returns null when all subset sums are at or below 100', () => {
        const validator = multiPercentageSumValidator({
            genders: ['female', 'male'],
            languages: ['de', 'fr', 'it', 'rm'],
        });
        const group = createGroup({female: 40, male: 60, de: 65.5, fr: 22.5, it: 10, rm: 2});

        expect(validator(group)).toBeNull();
    });

    it('returns errors for subsets exceeding 100 with their computed totals', () => {
        const validator = multiPercentageSumValidator({
            genders: ['female', 'male'],
            languages: ['de', 'fr'],
        });
        const group = createGroup({female: 60, male: 50, de: 80, fr: 25.5});

        expect(validator(group)).toEqual({
            gendersSumExceeded: {total: 110},
            languagesSumExceeded: {total: 105.5},
        });
    });

    it('parses numeric strings and ignores null, empty, or non-numeric values', () => {
        const validator = multiPercentageSumValidator({
            languages: ['de', 'fr', 'it', 'rm'],
        });
        const group = createGroup({de: '70.5', fr: null, it: '', rm: 'not-a-number'});

        expect(validator(group)).toBeNull();
    });

    it('flags only the subset that exceeds 100', () => {
        const validator = multiPercentageSumValidator({
            genders: ['female', 'male'],
            languages: ['de', 'fr'],
        });
        const group = createGroup({female: 50, male: 50, de: 60, fr: 41});

        expect(validator(group)).toEqual({
            languagesSumExceeded: {total: 101},
        });
    });
});
