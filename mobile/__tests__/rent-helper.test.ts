import { daysUntil, monthlyRent } from '@/utils/rent-helper';

describe('monthlyRent', () => {
	it('turns weekly, fortnightly and monthly rent into a monthly figure', () => {
		expect(monthlyRent('600', 'WEEKLY')).toBe(2600);
		expect(monthlyRent('1200', 'FORTNIGHTLY')).toBe(2600);
		expect(monthlyRent('2600', 'MONTHLY')).toBe(2600);
	});

	it('counts nothing when no rent is set', () => {
		expect(monthlyRent(null, 'WEEKLY')).toBe(0);
	});
});

describe('daysUntil', () => {
	const now = new Date('2026-12-01T00:00:00Z');

	it('counts whole days to a date', () => {
		expect(daysUntil('2026-12-31T00:00:00Z', now)).toBe(30);
	});

	it('is null when there is no date', () => {
		expect(daysUntil(null, now)).toBeNull();
	});
});
