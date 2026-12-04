const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (date: Date) =>
	new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const greeting = (now = new Date()) => {
	const hour = now.getHours();
	if (hour < 12) return 'Good morning';
	if (hour < 18) return 'Good afternoon';
	return 'Good evening';
};

const formatDate = (iso: string | null) =>
	iso
		? new Date(iso).toLocaleDateString(undefined, {
				day: 'numeric',
				month: 'short',
				year: 'numeric'
			})
		: 'No end date';

const formatDayLong = (now = new Date()) =>
	now.toLocaleDateString(undefined, {
		weekday: 'long',
		day: 'numeric',
		month: 'long'
	});

const formatTime = (iso: string) =>
	new Date(iso).toLocaleTimeString(undefined, {
		hour: 'numeric',
		minute: '2-digit'
	});

const dayGroup = (iso: string, now = new Date()) => {
	const days = Math.round((startOfDay(now) - startOfDay(new Date(iso))) / DAY_MS);
	if (days <= 0) return 'Today';
	if (days < 7) return 'This week';
	return 'Earlier';
};

const monthsBetween = (fromIso: string, toIso: string | null, now = new Date()) => {
	const start = new Date(fromIso);
	const months =
		(now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());
	const total = toIso
		? (new Date(toIso).getFullYear() - start.getFullYear()) * 12 +
			(new Date(toIso).getMonth() - start.getMonth())
		: null;
	return { current: Math.max(1, months + 1), total };
};

const progress = (fromIso: string, toIso: string | null, now = new Date()) => {
	if (!toIso) return 0;
	const from = new Date(fromIso).getTime();
	const span = new Date(toIso).getTime() - from;
	return span <= 0 ? 0 : Math.min(1, Math.max(0, (now.getTime() - from) / span));
};

export const TimeHelper = {
	greeting,
	formatDate,
	formatDayLong,
	formatTime,
	dayGroup,
	monthsBetween,
	progress
};
