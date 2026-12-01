import { Paper } from '@/@types/records/type';
import { ChangeRequest, ReportedCondition, Tradesperson } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { Uuid } from '@/utils/uuid-helper';

import { handleGetTenancyDetail } from './action';
import { changeRequestsFrom, RawCorrection, RawRemoval } from './change-requests';
import { TenancyExtraAtom } from './extra-jotai';

const rowsOf = <T>(response: Awaited<ReturnType<typeof ApiService>>): T[] => {
	if (isException(response)) return [];
	const data = response.data;
	return Array.isArray(data) ? data : (data?.results ?? []);
};

export const handleGetTenancyExtras = async (id: number, current: boolean) => {
	store.set(TenancyExtraAtom, (prev) => ({
		...prev,
		tenancy_id: id,
		loading: true
	}));
	const [providers, papers, reported, corrections, removals] = await Promise.all([
		current ? ApiService({ url: EndPoints.tenancy_providers(id) }) : null,
		ApiService({ url: EndPoints.tenancy_documents(id) }),
		ApiService({ url: EndPoints.tenancy_evidence(id) }),
		ApiService({ url: EndPoints.tenancy_corrections(id) }),
		ApiService({ url: EndPoints.tenancy_removals(id) })
	]);
	const requests = changeRequestsFrom(
		rowsOf<RawCorrection>(corrections),
		rowsOf<RawRemoval>(removals)
	);
	store.set(TenancyExtraAtom, {
		tenancy_id: id,
		loading: false,
		providers: providers ? rowsOf<Tradesperson>(providers) : [],
		papers: rowsOf<Paper>(papers),
		reported: rowsOf<ReportedCondition>(reported),
		requests
	});
};

const refreshDetail = async (id: number, current: boolean) => {
	await Promise.all([handleGetTenancyDetail(id), handleGetTenancyExtras(id, current)]);
};

export const handleAnswerTermChange = async (
	id: number,
	changeId: number,
	answer: 'approve' | 'decline'
) => {
	const result = await ApiService({
		url: EndPoints.tenancy_term_answer(id, changeId, answer),
		method: 'POST'
	});
	if (isException(result)) return result;
	await handleGetTenancyDetail(id);
	return null;
};

export const handleInviteHousemate = async (id: number, email: string, current: boolean) => {
	const result = await ApiService({
		url: EndPoints.tenancy_invite(id),
		method: 'POST',
		data: { email }
	});
	if (isException(result)) return result;
	await refreshDetail(id, current);
	return null;
};

export const handleWithdrawHousemate = async (
	id: number,
	invitationId: number,
	current: boolean
) => {
	const result = await ApiService({
		url: EndPoints.tenancy_invite_withdraw(id, invitationId),
		method: 'POST'
	});
	if (isException(result)) return result;
	await refreshDetail(id, current);
	return null;
};

export const handleConfirmPaper = async (id: number, versionId: number) => {
	const result = await ApiService({
		url: EndPoints.paper_confirm(id, versionId),
		method: 'POST',
		data: { idempotency_key: Uuid.make() }
	});
	if (isException(result)) return result;
	await handleGetTenancyExtras(id, true);
	return null;
};

export const handleFlagPaper = async (id: number, versionId: number, reason: string) => {
	const result = await ApiService({
		url: EndPoints.paper_flag(id, versionId),
		method: 'POST',
		data: { idempotency_key: Uuid.make(), reason }
	});
	if (isException(result)) return result;
	await handleGetTenancyExtras(id, true);
	return null;
};
