// @vitest-environment node
import {dateReviver} from './date-reviver';

describe('dateReviver', () => {
    it.each(['2025-03-15T10:30:00Z', '2025-03-15T10:30:00.123Z', '2025-03-15T10:30:00+02:00', '2025-03-15T10:30:00-05:00', '2025-03-15T10:30:00'])(
        'converts ISO timestamp "%s" to a Date instance',
        isoString => {
            const revived = dateReviver('createdAt', isoString);

            expect(revived).toBeInstanceOf(Date);
            expect((revived as Date).getTime()).toBe(new Date(isoString).getTime());
        }
    );

    it.each(['2025-03-15', 'not-a-date', '', 12345, null, undefined, true])('leaves non-ISO value %s unchanged', value => {
        expect(dateReviver('field', value)).toBe(value);
    });

    it('revives nested ISO dates when passed to JSON.parse', () => {
        const parsed = JSON.parse('{"name":"Committee","created":"2025-06-01T08:15:30Z","count":3}', dateReviver);

        expect(parsed.name).toBe('Committee');
        expect(parsed.count).toBe(3);
        expect(parsed.created).toBeInstanceOf(Date);
        expect(parsed.created.toISOString()).toBe('2025-06-01T08:15:30.000Z');
    });
});
