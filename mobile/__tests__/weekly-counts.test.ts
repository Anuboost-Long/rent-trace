import { weeklyCounts } from '@/utils/weekly-counts';

describe('weeklyCounts', () => {
	const now = new Date(2026, 11, 2);

	it('returns one entry per week starting on Monday, oldest first', () => {
		const weeks = weeklyCounts([], 4, now);
		expect(weeks.map((week) => week.start)).toEqual([
			'2026-11-09',
			'2026-11-16',
			'2026-11-23',
			'2026-11-30'
		]);
	});

	it('counts each date in its week, Sunday with the week that began on Monday', () => {
		const weeks = weeklyCounts(
			['2026-12-01T09:00:00', '2026-12-06T20:00:00', '2026-11-25T09:00:00'],
			4,
			now
		);
		expect(weeks.map((week) => week.count)).toEqual([0, 0, 1, 2]);
	});

	it('ignores dates older than the range', () => {
		const weeks = weeklyCounts(['2026-01-01T09:00:00'], 4, now);
		expect(weeks.every((week) => week.count === 0)).toBe(true);
	});
});
