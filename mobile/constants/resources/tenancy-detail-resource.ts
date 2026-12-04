import { MoneyTerms, TermChange } from '@/@types/tenancy/type';
import { PillTone } from '@/components/common/status-pill';

import { formatMoney, formatRent } from './tenancy-resource';

export const rentOf = (terms: MoneyTerms) =>
	terms.rent_amount && terms.rent_frequency
		? formatRent(terms.rent_amount, terms.rent_frequency)
		: 'Not set';

export const bondOf = (terms: MoneyTerms) => formatMoney(terms.bond_amount);

export const changedTerms = ({ before, after }: Pick<TermChange, 'before' | 'after'>) =>
	[
		{ label: 'Rent', before: rentOf(before), after: rentOf(after) },
		{ label: 'Bond', before: bondOf(before), after: bondOf(after) }
	].filter((row) => row.before !== row.after);

export const TermChangeStatusLabel: Record<string, string> = {
	PENDING: 'Waiting for approval',
	EXPIRED: 'Expired',
	APPLIED: 'Applied',
	DECLINED: 'Declined',
	WITHDRAWN: 'Withdrawn',
	SUPERSEDED: 'Replaced',
	CLOSED: 'Closed with the tenancy'
};

type Labelled = { label: string; tone: PillTone };

/** What the tenant sees; a question from an admin on an escalated report reads differently. */
export const evidenceStatusFor = (report: { status: string; escalated_at: string | null }) =>
	report.status === 'NEEDS_INFORMATION' && report.escalated_at
		? { label: 'An admin asked for more', tone: 'warning' as const }
		: (EvidenceStatus[report.status] ?? EvidenceStatus.PENDING_REVIEW);

export const EvidenceStatus: Record<string, Labelled> = {
	PENDING_REVIEW: { label: 'Waiting for your landlord', tone: 'warning' },
	NEEDS_INFORMATION: { label: 'Your landlord asked for more', tone: 'warning' },
	APPROVED: { label: 'Approved', tone: 'success' },
	REJECTED: { label: 'Rejected by an admin', tone: 'danger' },
	DISPUTED: { label: 'Rejected', tone: 'danger' },
	CANCELLED: { label: 'Withdrawn', tone: 'neutral' },
	EXPIRED: { label: 'Expired', tone: 'neutral' }
};

export const RequestStatus: Record<string, Labelled> = {
	PENDING_REVIEW: { label: 'Waiting for a decision', tone: 'warning' },
	APPROVED: { label: 'Approved', tone: 'success' },
	REJECTED: { label: 'Rejected', tone: 'danger' },
	STALE: { label: 'Note changed', tone: 'neutral' },
	CANCELLED: { label: 'Withdrawn', tone: 'neutral' }
};

export const InvitationStatus: Record<string, Labelled> = {
	PENDING: { label: 'Waiting', tone: 'warning' },
	ACCEPTED: { label: 'Joined', tone: 'success' },
	DECLINED: { label: 'Declined', tone: 'danger' },
	EXPIRED: { label: 'Expired', tone: 'neutral' },
	WITHDRAWN: { label: 'Withdrawn', tone: 'neutral' },
	CANCELLED: { label: 'Cancelled', tone: 'neutral' }
};

export const IssuePriorityLabel: Record<string, { label: string; tone: PillTone }> = {
	LOW: { label: 'Low priority', tone: 'neutral' },
	MEDIUM: { label: 'Medium priority', tone: 'primary' },
	HIGH: { label: 'High priority', tone: 'warning' },
	URGENT: { label: 'Urgent', tone: 'danger' }
};

export const IssueStatusLabel: Record<string, string> = {
	REPORTED: 'Reported',
	ACKNOWLEDGED: 'Acknowledged',
	IN_PROGRESS: 'In progress',
	CLOSED: 'Closed'
};

export const IssueVisitLabel: Record<string, string> = {
	PROVIDER_BOOKED: 'Tradesperson booked',
	VISIT_DONE: 'Visit done',
	CLOSING_REJECTED: 'Closing rejected'
};

export const ClosureOutcomeLabel: Record<string, string> = {
	FIXED: 'Fixed',
	NOT_FIXED_NO_ACTION: 'Not fixed, no action will be taken'
};
