import { Provider } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';

import { handleGetLandlordProviders } from './action';

export type ProviderBody = {
	business_name: string;
	contact_name: string | null;
	phone_number: string | null;
	email: string | null;
	website: string | null;
	address: string | null;
	description: string | null;
	category_codes: string[];
	properties: {
		property_id: number;
		is_recommended: boolean;
		contract_notes: string | null;
	}[];
};

export const handleGetProvider = async (id: number) => {
	const result = await ApiService({ url: EndPoints.landlord_provider(id) });
	return isException(result) ? result : (result.data as Provider);
};

export const handleGetProviderCategories = async () => {
	const result = await ApiService({
		url: EndPoints.landlord_provider_categories
	});
	return isException(result) ? [] : (result.data as { code: string; name: string }[]);
};

export const handleCreateProvider = async (body: ProviderBody) => {
	const result = await ApiService({
		url: EndPoints.landlord_providers,
		method: 'POST',
		data: body
	});
	if (isException(result)) return result;
	await handleGetLandlordProviders({});
	return result.data as Provider;
};

export const handleUpdateProvider = async (id: number, body: ProviderBody) => {
	const result = await ApiService({
		url: EndPoints.landlord_provider(id),
		method: 'PATCH',
		data: body
	});
	if (isException(result)) return result;
	await handleGetLandlordProviders({});
	return null;
};

export const handleDeleteProvider = async (id: number) => {
	const result = await ApiService({
		url: EndPoints.landlord_provider(id),
		method: 'DELETE'
	});
	if (isException(result)) return result;
	await handleGetLandlordProviders({});
	return null;
};
