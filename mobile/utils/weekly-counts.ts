import { toIsoDate } from './calendar-grid';

const mondayOf = (date: Date) => {
	const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
	monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
	return monday;
};

/** How many of the dates fall in each of the last `weeks` weeks (Monday to Sunday), oldest first. */
export const weeklyCounts = (dates: string[], weeks = 8, now = new Date()) => {
	const thisMonday = mondayOf(now);
	const starts = Array.from({ length: weeks }, (_week, index) => {
		const start = new Date(thisMonday);
		start.setDate(start.getDate() - 7 * (weeks - 1 - index));
		return start;
	});
	const counts = starts.map(() => 0);
	for (const iso of dates) {
		const monday = mondayOf(new Date(iso));
		const index = starts.findIndex((start) => start.getTime() === monday.getTime());
		if (index >= 0) counts[index] += 1;
	}
	return starts.map((start, index) => ({ start: toIsoDate(start), count: counts[index] }));
};
