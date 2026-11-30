import { LandlordEvidence, UnitCondition } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { Uuid } from '@/utils/uuid-helper';

const listOf = <T>(result: Awaited<ReturnType<typeof ApiService>>): T[] =>
	isException(result) ? [] : (result.data as T[]);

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
