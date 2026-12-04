import { ClosureOutcome, IssueDetail } from '@/@types/records/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';
import { PickedFile } from '@/utils/file-helper';

import { addPhotos } from '../tenancy/file-action';
import { IssueAtom } from './issue-jotai';

export const handleGetIssueDetail = async (id: number) => {
	const result = await ApiService({ url: EndPoints.maintenance_detail(id) });
	if (isException(result)) {
		store.set(IssueAtom, (prev) => ({
			detail: prev.detail?.id === id ? prev.detail : null,
			missing: result.error.status === 404,
			error: result.error.status === 404 ? '' : ErrorMessage(result).title
		}));
		return;
	}
	store.set(IssueAtom, {
		detail: result.data as IssueDetail,
		missing: false,
		error: ''
	});
};

export const handleClearIssue = () =>
	store.set(IssueAtom, { detail: null, missing: false, error: '' });

const act = async (url: string, data?: object) => {
	const result = await ApiService({ url, method: 'POST', data });
	return isException(result) ? result : null;
};

export const handleProposeClosure = (id: number, outcome: ClosureOutcome, reason: string) =>
	act(EndPoints.maintenance_closure(id), { outcome, reason });

export const handleWithdrawClosure = (id: number) =>
	act(EndPoints.maintenance_closure_withdraw(id));

export const handleAnswerClosure = (id: number, proposalId: number, answer: 'approve' | 'reject') =>
	act(EndPoints.maintenance_closure_answer(id, proposalId, answer));

export const handleAddIssuePhotos = (id: number, photos: PickedFile[]) =>
	addPhotos(EndPoints.maintenance_photos(id), photos);

export const handleRemoveIssuePhoto = async (id: number, fileId: number) => {
	const result = await ApiService({
		url: EndPoints.maintenance_photo(id, fileId),
		method: 'DELETE'
	});
	return isException(result) ? result : null;
};

export const handleIssueStep = (
	id: number,
	step: 'acknowledge' | 'start' | 'assignment/complete'
) => act(EndPoints.maintenance_step(id, step));

export const handleBookProvider = (id: number, providerId: number, scheduledAt?: string) =>
	act(EndPoints.maintenance_step(id, 'assignment'), {
		service_provider_id: providerId,
		...(scheduledAt && { scheduled_at: scheduledAt })
	});

export const handleCloseVacant = (id: number, outcome: ClosureOutcome, reason: string) =>
	act(EndPoints.maintenance_step(id, 'close'), { outcome, reason });
