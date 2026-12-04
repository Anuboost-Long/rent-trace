import { ChangeRequest } from '@/@types/tenancy/type';

export type RawCorrection = {
	id: number;
	requester_side?: 'TENANT' | 'LANDLORD';
	record_id: number;
	status: string;
	current_title: string;
	proposed_description: string;
	submitted_at: string;
	admin_reason: string | null;
};
export type RawRemoval = {
	id: number;
	requester_side?: 'TENANT' | 'LANDLORD';
	status: string;
	items: { title: string | null; record_id: number }[];
	reason: string;
	submitted_at: string;
	admin_reason: string | null;
};

export const changeRequestsFrom = (
	corrections: RawCorrection[],
	removals: RawRemoval[]
): ChangeRequest[] =>
	[
		...corrections.map((item) => ({
			key: `correction-${item.id}`,
			id: item.id,
			record_ids: [item.record_id],
			kind: 'Correction' as const,
			heading: `Correction to ${item.current_title}`,
			detail: item.proposed_description,
			status: item.status,
			submitted_at: item.submitted_at,
			admin_reason: item.admin_reason,
			requester_side: item.requester_side
		})),
		...removals.map((item) => ({
			key: `removal-${item.id}`,
			id: item.id,
			record_ids: item.items.map((entry) => entry.record_id),
			kind: 'Removal' as const,
			heading: `Removal of ${item.items.map((entry) => entry.title ?? 'a note').join(', ')}`,
			detail: item.reason,
			status: item.status,
			submitted_at: item.submitted_at,
			admin_reason: item.admin_reason,
			requester_side: item.requester_side
		}))
	].sort((a, b) => b.submitted_at.localeCompare(a.submitted_at));
