import { LandlordTenancyDetail } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { LandlordTenancyAtom } from './jotai';

type Body = Record<string, string | number | boolean | null | undefined>;

export const handleGetLandlordTenancy = async (id: number) => {
	store.set(LandlordTenancyAtom, (prev) => ({
		detail: prev.detail?.id === id ? prev.detail : null,
		loading: true,
		error: ''
	}));
	const result = await ApiService({ url: EndPoints.landlord_tenancy(id) });
	if (isException(result)) {
		store.set(LandlordTenancyAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(result).title
		}));
		return;
	}
	store.set(LandlordTenancyAtom, {
		detail: result.data as LandlordTenancyDetail,
		loading: false,
		error: ''
	});
};

const refreshAfter = async (id: number, result: Awaited<ReturnType<typeof ApiService>>) => {
	if (isException(result)) return result;
	await handleGetLandlordTenancy(id);
	return null;
};

const clean = (body: Body) =>
	Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));

export const handleCreateTenancy = async (body: Body) => {
	const result = await ApiService({
		url: EndPoints.landlord_tenancies,
		method: 'POST',
		data: clean(body)
	});
	return isException(result) ? result : (result.data as { id: number });
};

export const handleUpdateTenancy = async (id: number, body: Body) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_tenancy(id),
			method: 'PATCH',
			data: clean(body)
		})
	);

export const handleTenancyAction = async (id: number, action: 'activate' | 'end' | 'cancel') =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_tenancy_action(id, action),
			method: 'POST'
		})
	);

export const handleInviteTenant = async (id: number, email: string, is_primary: boolean) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_tenancy_invite(id),
			method: 'POST',
			data: { email, is_primary }
		})
	);

export const handleInvitationAction = async (
	id: number,
	invitationId: number,
	action: 'approve' | 'decline' | 'resend' | 'revoke'
) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_invitation_action(id, invitationId, action),
			method: 'POST'
		})
	);

export const handleWithdrawChange = async (id: number, changeId: number) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_change_withdraw(id, changeId),
			method: 'POST'
		})
	);
