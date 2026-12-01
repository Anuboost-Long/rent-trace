import { addDays, addMonths, describeMonth, firstOfNextMonth, isoToday } from '@/utils/date-helper';

describe('date helpers', () => {
	it('formats today as year-month-day', () => {
		expect(isoToday(new Date(2026, 11, 1))).toBe('2026-12-01');
	});

	it('adds days across a month end', () => {
		expect(addDays('2026-12-28', 7)).toBe('2027-01-04');
	});

	it('adds months and keeps the day', () => {
		expect(addMonths('2026-12-01', 12)).toBe('2027-12-01');
		expect(addMonths('2026-11-16', 6)).toBe('2027-05-16');
	});

	it('uses the last day when the next month is shorter', () => {
		expect(addMonths('2026-08-31', 6)).toBe('2027-02-28');
	});

	it('finds the first of next month, including in December', () => {
		expect(firstOfNextMonth(new Date(2026, 11, 15))).toBe('2027-01-01');
	});

	it('describes a year-month for chart labels', () => {
		expect(describeMonth('2026-12')).toEqual({ short: 'Dec', long: 'December 2026' });
		expect(describeMonth('2027-01').short).toBe('Jan');
	});
});
