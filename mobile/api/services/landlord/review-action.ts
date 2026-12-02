import { LandlordEvidence, UnitCondition } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import {
	changeRequestsFrom,
	RawCorrection,
	RawRemoval
} from '@/api/services/tenancy/change-requests';
import { CorrectionBody } from '@/api/services/tenancy/request-action';
import { Uuid } from '@/utils/uuid-helper';

const listOf = <T>(result: Awaited<ReturnType<typeof ApiService>>): T[] =>
	isException(result) ? [] : (result.data as T[]);

export const handleGetLandlordRequests = async (unitId: number) => {
	const params = { unit_id: unitId };
	const [corrections, removals] = await Promise.all([
		ApiService({ url: EndPoints.landlord_corrections, params }),
		ApiService({ url: EndPoints.landlord_removals, params })
	]);
	return changeRequestsFrom(listOf<RawCorrection>(corrections), listOf<RawRemoval>(removals));
};

const post = async (url: string, data: object) => {
	const result = await ApiService({ url, method: 'POST', data });
	return isException(result) ? result : null;
};

export const handleAskLandlordCorrection = (body: CorrectionBody) =>
	post(EndPoints.landlord_corrections, body);

export const handleAskLandlordRemoval = (recordId: number, reason: string) =>
	post(EndPoints.landlord_removals, {
		record_ids: [recordId],
		reason,
		include_descendants: true
	});

export const handleWithdrawLandlordRequest = (kind: 'Correction' | 'Removal', id: number) =>
	post(
		kind === 'Correction'
			? EndPoints.landlord_correction_cancel(id)
			: EndPoints.landlord_removal_cancel(id),
		{}
	);

export const handleGetLandlordEvidence = async (unitId?: number) =>
	listOf<LandlordEvidence>(
		await ApiService({
			url: EndPoints.landlord_evidence,
			params: unitId ? { unit_id: unitId } : undefined
		})
	);

const step = async (
	id: number,
	action: 'approve' | 'reject' | 'request-information' | 'escalate',
	data: object
) => {
	const result = await ApiService({
		url: EndPoints.landlord_evidence_action(id, action),
		method: 'POST',
		data
	});
	return isException(result) ? result : null;
};

export const handleApproveEvidence = (id: number) =>
	step(id, 'approve', { idempotency_key: Uuid.make() });
export const handleRejectEvidence = (id: number, reason: string) =>
	step(id, 'reject', { idempotency_key: Uuid.make(), reason });
export const handleAskForInformation = (id: number, reason: string) =>
	step(id, 'request-information', { idempotency_key: Uuid.make(), reason });
export const handleAnswerAdminQuestion = async (id: number, message: string) => {
	const result = await ApiService({
		url: EndPoints.landlord_evidence_answer_admin(id),
		method: 'POST',
		data: { message }
	});
	return isException(result) ? result : null;
};

export const handleEscalateLandlordEvidence = (id: number, reason: string) =>
	step(id, 'escalate', { reason });

export const handleGetUnitConditions = async (unitId: number) =>
	listOf<UnitCondition>(
		await ApiService({
			url: EndPoints.landlord_conditions,
			params: { unit_id: unitId }
		})
	);

type ConditionBody = {
	title: string;
	description: string;
	observed_at: string;
	is_shown_to_tenants: boolean;
};

export const handleSaveCondition = async (unitId: number, body: ConditionBody, id?: number) => {
	const result = id
		? await ApiService({
				url: EndPoints.landlord_condition(id),
				method: 'PATCH',
				data: body
			})
		: await ApiService({
				url: EndPoints.landlord_conditions,
				method: 'POST',
				data: { unit_id: unitId, ...body }
			});
	return isException(result) ? result : null;
};

export const handleDeleteCondition = async (id: number) => {
	const result = await ApiService({
		url: EndPoints.landlord_condition(id),
		method: 'DELETE'
	});
	return isException(result) ? result : null;
};

export const landlordStatusFor = (report: { status: string; escalated_at: string | null }) =>
	report.status === 'NEEDS_INFORMATION' && report.escalated_at
		? { label: 'An admin asked for more', tone: 'warning' as const }
		: (landlordEvidenceStatus[report.status] ?? landlordEvidenceStatus.PENDING_REVIEW);

export const landlordEvidenceStatus: Record<
	string,
	{
		label: string;
		tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
	}
> = {
	PENDING_REVIEW: { label: 'Waiting for you', tone: 'warning' },
	NEEDS_INFORMATION: {
		label: "Waiting for the tenant's reply",
		tone: 'primary'
	},
	APPROVED: { label: 'Approved', tone: 'success' },
	REJECTED: { label: 'Rejected by an admin', tone: 'danger' },
	DISPUTED: { label: 'Rejected', tone: 'danger' },
	CANCELLED: { label: 'Withdrawn by the tenant', tone: 'neutral' },
	EXPIRED: { label: 'Expired', tone: 'neutral' }
};
