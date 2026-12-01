import { PaperVersion } from '@/@types/records/type';
import { adminDecisionDetail, adminDecisionSummary } from '@/utils/paper-decision';

const version = (decision: PaperVersion['admin_decision']) =>
	({ admin_decision: decision }) as PaperVersion;

describe('admin decision on a paper', () => {
	it('says the admin confirmed it, with the reason', () => {
		const confirmed = version({ outcome: 'CONFIRMED', reason: 'The receipt is genuine.' });
		expect(adminDecisionSummary(confirmed)).toBe('Admin confirmed it');
		expect(adminDecisionDetail(confirmed)).toBe('Admin confirmed it: The receipt is genuine.');
	});

	it('says the admin upheld the flag, with the reason', () => {
		const upheld = version({ outcome: 'FLAG_UPHELD', reason: 'Wrong date.' });
		expect(adminDecisionSummary(upheld)).toBe('Admin upheld the flag');
		expect(adminDecisionDetail(upheld)).toBe('Admin upheld the flag: Wrong date.');
	});

	it.each([null, undefined])('shows nothing when there is no decision (%s)', (none) => {
		expect(adminDecisionSummary(version(none))).toBeNull();
		expect(adminDecisionDetail(version(none))).toBeNull();
	});
});
