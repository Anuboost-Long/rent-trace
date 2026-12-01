import {
	clampToBounds,
	isDayOutOfBounds,
	isMonthOutOfBounds,
	isYearOutOfBounds,
	monthGrid,
	parseIsoDate,
	shiftMonth,
	toIsoDate,
	yearPage
} from '@/utils/calendar-grid';

describe('calendar grid', () => {
	it('turns dates into year-month-day and back', () => {
		expect(toIsoDate(new Date(2026, 11, 1))).toBe('2026-12-01');
		expect(parseIsoDate('2026-12-01')?.getDate()).toBe(1);
		expect(parseIsoDate('')).toBeNull();
		expect(parseIsoDate('not a date')).toBeNull();
	});

	it('lays out six weeks starting on Monday', () => {
		const weeks = monthGrid(2026, 11);
		expect(weeks).toHaveLength(6);
		expect(weeks.every((week) => week.length === 7)).toBe(true);
		expect(weeks[0][0].iso).toBe('2026-11-30');
		expect(weeks[0][1]).toEqual({ iso: '2026-12-01', day: 1, inMonth: true });
		expect(weeks[0][0].inMonth).toBe(false);
	});

	it('moves across year ends', () => {
		expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
		expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
	});

	it('checks days, months and years against the allowed dates', () => {
		const bounds = { min: '2026-12-10', max: '2027-02-20' };
		expect(isDayOutOfBounds('2026-12-09', bounds)).toBe(true);
		expect(isDayOutOfBounds('2026-12-10', bounds)).toBe(false);
		expect(isDayOutOfBounds('2027-02-21', bounds)).toBe(true);
		expect(isMonthOutOfBounds(2026, 10, bounds)).toBe(true);
		expect(isMonthOutOfBounds(2026, 11, bounds)).toBe(false);
		expect(isMonthOutOfBounds(2027, 2, bounds)).toBe(true);
		expect(isYearOutOfBounds(2025, bounds)).toBe(true);
		expect(isYearOutOfBounds(2027, bounds)).toBe(false);
		expect(isDayOutOfBounds('1999-01-01')).toBe(false);
	});

	it('pulls the month on show back inside the allowed dates', () => {
		const bounds = { min: '2026-12-10', max: '2027-02-20' };
		expect(clampToBounds(2026, 3, bounds)).toEqual({ year: 2026, month: 11 });
		expect(clampToBounds(2028, 5, bounds)).toEqual({ year: 2027, month: 1 });
		expect(clampToBounds(2027, 0, bounds)).toEqual({ year: 2027, month: 0 });
	});

	it('pages years in blocks of twelve', () => {
		expect(yearPage(2026)[0]).toBe(2016);
		expect(yearPage(2026)).toHaveLength(12);
		expect(yearPage(2027).at(-1)).toBe(2027);
	});
});
