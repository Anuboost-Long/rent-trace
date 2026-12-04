const PERIODS_PER_YEAR: Record<string, number> = { WEEKLY: 52, FORTNIGHTLY: 26, MONTHLY: 12 };

export const monthlyRent = (amount: string | null, frequency: string | null) =>
	amount ? (Number(amount) * (PERIODS_PER_YEAR[frequency ?? 'WEEKLY'] ?? 52)) / 12 : 0;

export const daysUntil = (iso: string | null, now = new Date()) =>
	iso ? Math.ceil((new Date(iso).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)) : null;
