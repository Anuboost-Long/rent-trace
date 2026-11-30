import {
	LandlordContactRequest,
	LandlordOverview,
	LandlordTenancyDetail,
	LandlordTenancySummary,
	Paged,
	PropertyDetail,
	PropertySummary,
	Provider
} from '@/@types/landlord/type';
import { atom } from 'jotai';

import { emptyPaged } from './paged';

export const LandlordOverviewAtom = atom<{
	data: LandlordOverview | null;
	loading: boolean;
	error: string;
}>({ data: null, loading: false, error: '' });

export const LandlordPropertiesAtom = atom<Paged<PropertySummary>>(emptyPaged<PropertySummary>());
export const LandlordTenanciesAtom =
	atom<Paged<LandlordTenancySummary>>(emptyPaged<LandlordTenancySummary>());
export const LandlordRequestsAtom =
	atom<Paged<LandlordContactRequest>>(emptyPaged<LandlordContactRequest>());

export const LandlordPropertyAtom = atom<{
	detail: PropertyDetail | null;
	loading: boolean;
	error: string;
}>({ detail: null, loading: false, error: '' });

export const LandlordTenancyAtom = atom<{
	detail: LandlordTenancyDetail | null;
	loading: boolean;
	error: string;
}>({ detail: null, loading: false, error: '' });

export const LandlordProvidersAtom = atom<Paged<Provider>>(emptyPaged<Provider>());
