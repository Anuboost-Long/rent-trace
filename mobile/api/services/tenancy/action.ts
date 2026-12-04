import { Invitation, MyTenancy, MyTenancyDetail } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { TenancyAtom } from './jotai';

const CURRENT_FIRST = (a: MyTenancy, b: MyTenancy) => Number(b.is_current) - Number(a.is_current);

export const handleGetTenancyDetail = async (id: number) => {
	const result = await ApiService({ url: EndPoints.tenancy_detail(id) });
	if (isException(result)) {
		store.set(TenancyAtom, (prev) => ({
			...prev,
			error: ErrorMessage(result).title
		}));
		return;
	}
	const detail: MyTenancyDetail = result.data;
	store.set(TenancyAtom, (prev) => ({ ...prev, detail, error: '' }));
};

export const handleGetTenancies = async () => {
	store.set(TenancyAtom, (prev) => ({ ...prev, loading: true, error: '' }));
	const result = await ApiService({ url: EndPoints.tenancy_list });
	if (isException(result)) {
		store.set(TenancyAtom, (prev) => ({
			...prev,
			loading: false,
			loaded: true,
			error: ErrorMessage(result).title
		}));
		return;
	}

	const list = [...(result.data as MyTenancy[])].sort(CURRENT_FIRST);
	const { selected_id } = store.get(TenancyAtom);
	const selected = list.find((item) => item.id === selected_id) ?? list[0] ?? null;
	store.set(TenancyAtom, (prev) => ({
		...prev,
		list,
		loaded: true,
		loading: false,
		selected_id: selected?.id ?? null
	}));
	if (selected) await handleGetTenancyDetail(selected.id);
};

export const handleSelectTenancy = async (id: number) => {
	store.set(TenancyAtom, (prev) => ({
		...prev,
		selected_id: id,
		detail: null
	}));
	await handleGetTenancyDetail(id);
};

export const handleGetInvitations = async () => {
	const result = await ApiService({ url: EndPoints.tenancy_invitations });
	if (isException(result)) return;
	store.set(TenancyAtom, (prev) => ({
		...prev,
		invitations: result.data as Invitation[]
	}));
};

export const handleAcceptInvitation = async (id: number) => {
	const result = await ApiService({
		url: EndPoints.invitation_accept(id),
		method: 'POST'
	});
	if (isException(result)) return result;
	await Promise.all([handleGetInvitations(), handleGetTenancies()]);
	return null;
};

export const handleDeclineInvitation = async (id: number) => {
	const result = await ApiService({ url: EndPoints.invitation_decline(id), method: 'POST' });
	if (isException(result)) return result;
	await handleGetInvitations();
	return null;
};

export const handlePreviewInvitation = async (token: string) => {
	const result = await ApiService({
		url: `${EndPoints.invitation_preview}?token=${encodeURIComponent(token)}`
	});
	return isException(result) ? result : (result.data as Invitation);
};

export const handleAnswerInvitationByToken = async (
	token: string,
	answer: 'accept' | 'decline'
) => {
	const result = await ApiService({
		url:
			answer === 'accept'
				? EndPoints.invitation_accept_by_token
				: EndPoints.invitation_decline_by_token,
		method: 'POST',
		data: { token }
	});
	if (isException(result)) return result;
	await Promise.all([handleGetInvitations(), handleGetTenancies()]);
	return result.data as Invitation;
};
