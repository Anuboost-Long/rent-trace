import {
	LandlordContactRequest,
	RentTimelineMonth,
	LandlordOverview,
	PropertyDetail
} from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import {
	LandlordOverviewAtom,
	LandlordPropertiesAtom,
	LandlordProvidersAtom,
	LandlordPropertyAtom,
	LandlordRequestsAtom,
	LandlordTenanciesAtom
} from './jotai';
import { loadPaged } from './paged';

export const handleGetLandlordOverview = async () => {
	store.set(LandlordOverviewAtom, (prev) => ({
		...prev,
		loading: true,
		error: ''
	}));
	const result = await ApiService({ url: EndPoints.landlord_overview });
	if (isException(result)) {
		store.set(LandlordOverviewAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(result).title
		}));
		return;
	}
	store.set(LandlordOverviewAtom, {
		data: result.data as LandlordOverview,
		loading: false,
		error: ''
	});
};

export const handleGetLandlordProperties = (query: { q?: string; status?: string }, page = 1) =>
	loadPaged(LandlordPropertiesAtom, EndPoints.landlord_properties, query, page);

export const handleGetLandlordTenancies = (query: { q?: string; status?: string }, page = 1) =>
	loadPaged(LandlordTenanciesAtom, EndPoints.landlord_tenancies, query, page);

export const handleGetLandlordRequests = (query: { status?: string }, page = 1) =>
	loadPaged<LandlordContactRequest>(LandlordRequestsAtom, EndPoints.landlord_requests, query, page);

export const handleGetLandlordProperty = async (id: number) => {
	store.set(LandlordPropertyAtom, (prev) => ({
		detail: prev.detail?.id === id ? prev.detail : null,
		loading: true,
		error: ''
	}));
	const result = await ApiService({ url: EndPoints.landlord_property(id) });
	if (isException(result)) {
		store.set(LandlordPropertyAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(result).title
		}));
		return;
	}
	store.set(LandlordPropertyAtom, {
		detail: result.data as PropertyDetail,
		loading: false,
		error: ''
	});
};

export const handleRequestAction = async (id: number, action: 'accept' | 'decline' | 'revoke') => {
	const result = await ApiService({
		url: EndPoints.landlord_request_action(id, action),
		method: 'POST'
	});
	return isException(result) ? result : null;
};

export const handleGetLandlordProviders = (query: { q?: string; category?: string }, page = 1) =>
	loadPaged(LandlordProvidersAtom, EndPoints.landlord_providers, query, page);

export const handleGetRentTimeline = async () => {
	const result = await ApiService({ url: EndPoints.landlord_rent_timeline });
	return isException(result) ? [] : (result.data.months as RentTimelineMonth[]);
};
