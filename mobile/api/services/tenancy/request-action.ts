import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { PickedFile } from '@/utils/file-helper';

import { handleGetTenancyDetail } from './action';
import { handleGetTenancyExtras } from './extra-action';
import { addPhotos } from './file-action';

const send = async (tenancyId: number, url: string, data?: object) => {
	const result = await ApiService({ url, method: 'POST', data });
	if (isException(result)) return result;
	await Promise.all([handleGetTenancyExtras(tenancyId, true), handleGetTenancyDetail(tenancyId)]);
	return null;
};

export type ReplyBody = { message: string; title?: string; description?: string };

/** Answers a question. Photos go first so the answer's new revision carries them. */
export const handleReplyToQuestion = async (
	tenancyId: number,
	requestId: number,
	body: ReplyBody,
	photos: PickedFile[]
) => {
	const failure = await addPhotos(EndPoints.evidence_photos(tenancyId, requestId), photos, false);
	if (failure) return failure;
	return send(tenancyId, EndPoints.evidence_action(tenancyId, requestId, 'respond'), body);
};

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
