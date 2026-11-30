import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';

import { handleGetTenancyDetail } from './action';
import { handleGetTenancyExtras } from './extra-action';

const send = async (tenancyId: number, url: string, data?: object) => {
	const result = await ApiService({ url, method: 'POST', data });
	if (isException(result)) return result;
	await Promise.all([handleGetTenancyExtras(tenancyId, true), handleGetTenancyDetail(tenancyId)]);
	return null;
};

export const handleReplyToLandlord = (tenancyId: number, requestId: number, message: string) =>
	send(tenancyId, EndPoints.evidence_action(tenancyId, requestId, 'respond'), {
		message
	});

export const handleWithdrawEvidence = (tenancyId: number, requestId: number) =>
	send(tenancyId, EndPoints.evidence_action(tenancyId, requestId, 'cancel'));

export const handleEscalateEvidence = (tenancyId: number, requestId: number, reason: string) =>
	send(tenancyId, EndPoints.evidence_action(tenancyId, requestId, 'escalate'), {
		reason
	});

export type CorrectionBody = {
	record_id: number;
	what_is_incorrect: string;
	proposed_replacement: string;
	why_change_needed: string;
};

export const handleRequestCorrection = (tenancyId: number, body: CorrectionBody) =>
	send(tenancyId, EndPoints.tenancy_corrections(tenancyId), body);

export const handleRequestRemoval = (tenancyId: number, recordId: number, reason: string) =>
	send(tenancyId, EndPoints.tenancy_removals(tenancyId), {
		record_ids: [recordId],
		reason,
		include_descendants: true
	});

export const handleWithdrawRequest = (
	tenancyId: number,
	kind: 'Correction' | 'Removal',
	id: number
) =>
	send(
		tenancyId,
		kind === 'Correction'
			? EndPoints.correction_cancel(tenancyId, id)
			: EndPoints.removal_cancel(tenancyId, id)
	);
