export type DateBounds = { min?: string | null; max?: string | null };

export type CalendarDay = { iso: string; day: number; inMonth: boolean };

export const toIsoDate = (date: Date) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const parseIsoDate = (iso: string | null | undefined) => {
	if (!iso) return null;
	const [year, month, day] = iso.split('-').map(Number);
	if (!year || !month || !day) return null;
	const date = new Date(year, month - 1, day);
	return Number.isNaN(date.getTime()) ? null : date;
};

const lastDayOf = (year: number, month: number) => toIsoDate(new Date(year, month + 1, 0));

export const isDayOutOfBounds = (iso: string, bounds: DateBounds = {}) =>
	Boolean((bounds.min && iso < bounds.min) || (bounds.max && iso > bounds.max));

export const isMonthOutOfBounds = (year: number, month: number, bounds: DateBounds = {}) =>
	Boolean(
		(bounds.min && lastDayOf(year, month) < bounds.min) ||
		(bounds.max && toIsoDate(new Date(year, month, 1)) > bounds.max)
	);

export const isYearOutOfBounds = (year: number, bounds: DateBounds = {}) =>
	Boolean(
		(bounds.min && `${year}-12-31` < bounds.min) || (bounds.max && `${year}-01-01` > bounds.max)
	);

/** Moves a month and year by whole months, so December plus one is January of the next year. */
export const shiftMonth = (year: number, month: number, delta: number) => {
	const moved = new Date(year, month + delta, 1);
	return { year: moved.getFullYear(), month: moved.getMonth() };
};

/** Keeps the month on show inside the allowed dates. */
export const clampToBounds = (year: number, month: number, bounds: DateBounds = {}) => {
	const min = parseIsoDate(bounds.min);
	const max = parseIsoDate(bounds.max);
	if (min && isMonthOutOfBounds(year, month, { min: bounds.min })) {
		return { year: min.getFullYear(), month: min.getMonth() };
	}
	if (max && isMonthOutOfBounds(year, month, { max: bounds.max })) {
		return { year: max.getFullYear(), month: max.getMonth() };
	}
	return { year, month };
};

/** Six weeks of days that cover the month, starting on `weekStart` (1 is Monday). */
export const monthGrid = (year: number, month: number, weekStart = 1): CalendarDay[][] => {
	const lead = (new Date(year, month, 1).getDay() - weekStart + 7) % 7;
	return Array.from({ length: 6 }, (_week, week) =>
		Array.from({ length: 7 }, (_day, weekday) => {
			const date = new Date(year, month, 1 - lead + week * 7 + weekday);
			return {
				iso: toIsoDate(date),
				day: date.getDate(),
				inMonth: date.getMonth() === month && date.getFullYear() === year
			};
		})
	);
};

export const yearPage = (around: number, size = 12) => {
	const start = Math.floor(around / size) * size;
	return Array.from({ length: size }, (_item, index) => start + index);
};
