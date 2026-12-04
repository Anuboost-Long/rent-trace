const pad = (value: number) => String(value).padStart(2, '0');

const toIso = (date: Date) =>
	`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const fromIso = (iso: string) => {
	const [year, month, day] = iso.split('-').map(Number);
	return new Date(year, month - 1, day);
};

export const isoToday = (now = new Date()) => toIso(now);

export const addDays = (iso: string, days: number) => {
	const date = fromIso(iso);
	date.setDate(date.getDate() + days);
	return toIso(date);
};

/** One month later keeps the same day, or the last day of a shorter month, so 31 Aug + 6 months is 28 Feb. */
export const addMonths = (iso: string, months: number) => {
	const date = fromIso(iso);
	const day = date.getDate();
	date.setDate(1);
	date.setMonth(date.getMonth() + months);
	const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
	date.setDate(Math.min(day, lastDay));
	return toIso(date);
};

export const firstOfNextMonth = (now = new Date()) =>
	toIso(new Date(now.getFullYear(), now.getMonth() + 1, 1));

/** For example "Tue, 1 Dec 2026". */
export const formatLongDate = (iso: string) => {
	const [year, month, day] = iso.split('-').map(Number);
	return new Date(year, month - 1, day).toLocaleDateString('en-AU', {
		weekday: 'short',
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	});
};

const MONTH_NAMES = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];

/** Turns "2026-12" into { short: "Dec", long: "December 2026" }. */
export const describeMonth = (yearMonth: string) => {
	const [year, month] = yearMonth.split('-').map(Number);
	const name = MONTH_NAMES[month - 1];
	return { short: name.slice(0, 3), long: `${name} ${year}` };
};
