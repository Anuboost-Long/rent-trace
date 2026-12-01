import { TenancyStatus } from '@/@types/tenancy/type';
import { PillTone } from '@/components/common/status-pill';

export const TenancyStatusLabel: Record<TenancyStatus, string> = {
	DRAFT: 'Being set up',
	PENDING: 'Starting soon',
	ACTIVE: 'Current',
	ENDED: 'Ended',
	CANCELLED: 'Cancelled'
};

export const TenancyStatusTone: Record<TenancyStatus, PillTone> = {
	DRAFT: 'neutral',
	PENDING: 'warning',
	ACTIVE: 'success',
	ENDED: 'neutral',
	CANCELLED: 'neutral'
};

const PER: Record<string, string> = {
	WEEKLY: 'week',
	FORTNIGHTLY: 'fortnight',
	MONTHLY: 'month'
};

export const rentPeriod = (frequency: string | null) => PER[frequency ?? 'WEEKLY'] ?? 'week';

const dollars = new Intl.NumberFormat('en-AU', {
	style: 'currency',
	currency: 'AUD',
	minimumFractionDigits: 0,
	maximumFractionDigits: 2
});

export const formatMoney = (amount: string | null) =>
	amount ? dollars.format(Number(amount)) : 'Not set';

export const formatRent = (amount: string | null, frequency: string | null) =>
	amount
		? `${dollars.format(Number(amount))} per ${PER[frequency ?? 'WEEKLY'] ?? 'week'}`
		: 'Not set';
