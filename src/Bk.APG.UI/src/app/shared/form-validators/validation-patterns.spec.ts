// @vitest-environment node
import {ECH_EMAIL_PATTERN, TEL_PATTERN, URL_PATTERN} from './validation-patterns';

describe('validation-patterns', () => {
    describe('ECH_EMAIL_PATTERN', () => {
        it.each(['anna.muster@bk.admin.ch', 'müller+test@sub.example.org', 'user_1-2@domain.co.uk'])('matches valid email "%s"', email => {
            expect(ECH_EMAIL_PATTERN.test(email)).toBe(true);
        });

        it.each(['plainaddress', 'missing@tld', '@missinglocal.ch', 'space in@mail.ch', `${'a'.repeat(90)}@example.ch`])(
            'rejects invalid email "%s"',
            email => {
                expect(ECH_EMAIL_PATTERN.test(email)).toBe(false);
            }
        );
    });

    describe('TEL_PATTERN', () => {
        it.each(['+41 58 462 21 11', '+41584622111', '+1234567'])('matches valid international phone "%s"', phone => {
            expect(TEL_PATTERN.test(phone)).toBe(true);
        });

        it.each(['058 462 21 11', '+41 12', '+41  58 462', '+41 abc 1234'])('rejects invalid phone "%s"', phone => {
            expect(TEL_PATTERN.test(phone)).toBe(false);
        });
    });

    describe('URL_PATTERN', () => {
        it.each(['https://www.admin.ch', 'http://example.com/path?a=1&b=2#top', 'www.bk.admin.ch/de/startseite'])('matches valid URL "%s"', url => {
            expect(URL_PATTERN.test(url)).toBe(true);
        });

        it.each(['not a url', 'http://localhost', 'justword'])('rejects invalid URL "%s"', url => {
            expect(URL_PATTERN.test(url)).toBe(false);
        });
    });
});
