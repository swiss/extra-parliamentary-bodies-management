// @vitest-environment node
import {
    federalDutyJustificationTexts,
    getFederalDutyJustification,
    isFederalDutyJustification,
    isFederalDutyJustificationApplicable,
} from './federal-duty-justification';

describe('federal-duty-justification', () => {
    it.each(['f2e2af70-d1d4-42b5-b23a-793cbc220064', '0a4b7f1d-d8bf-4932-bece-dd2a51cc2d59'])(
        'returns true for applicable committee type id %s',
        committeeTypeId => {
            expect(isFederalDutyJustificationApplicable(committeeTypeId)).toBe(true);
        }
    );

    it.each([undefined, '', '00000000-0000-0000-0000-000000000000'])('returns false for non-applicable committee type id %s', committeeTypeId => {
        expect(isFederalDutyJustificationApplicable(committeeTypeId)).toBe(false);
    });

    it('returns the German legal justification text', () => {
        expect(getFederalDutyJustification()).toBe(federalDutyJustificationTexts.de);
    });

    it('recognizes the standard justification text and rejects others', () => {
        expect(isFederalDutyJustification(federalDutyJustificationTexts.de)).toBe(true);
        expect(isFederalDutyJustification('Custom justification')).toBe(false);
        expect(isFederalDutyJustification(undefined)).toBe(false);
    });
});
