import { ContactRequest, SendContactBody } from '@/@types/contact/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';

import { ContactAtom } from './jotai';

export const handleGetContactRequests = async () => {
	store.set(ContactAtom, (prev) => ({ ...prev, loading: true }));
	const result = await ApiService({ url: EndPoints.contact_list });
	if (isException(result)) {
		store.set(ContactAtom, (prev) => ({ ...prev, loading: false }));
		return;
	}
	const page = result.data;
	const requests: ContactRequest[] = Array.isArray(page) ? page : (page.results ?? []);
	store.set(ContactAtom, { loading: false, requests });
};

export const handleSendContactRequest = async (body: SendContactBody) => {
	const result = await ApiService({
		url: EndPoints.contact_list,
		method: 'POST',
		data: body
	});
	if (isException(result)) return result;
	await handleGetContactRequests();
	return null;
};

export const handleCancelContactRequest = async (id: number) => {
	const result = await ApiService({
		url: EndPoints.contact_cancel(id),
		method: 'POST'
	});
	if (isException(result)) return result;
	await handleGetContactRequests();
	return null;
};
