import { ListingDetail, ListingFilters, ListingSummary } from '@/@types/listing/type';
import { atom } from 'jotai';

type ListingAtomProp = {
	loading: boolean;
	loading_more: boolean;
	error: string;
	items: ListingSummary[];
	count: number;
	page: number;
	total_pages: number;
	filters: ListingFilters;
	detail: ListingDetail | null;
	detail_loading: boolean;
	detail_error: string;
	detail_gone: boolean;
};

export const NO_FILTERS: ListingFilters = {
	q: '',
	type: '',
	min_rent: '',
	max_rent: '',
	sort: 'newest'
};

export const ListingAtom = atom<ListingAtomProp>({
	loading: false,
	loading_more: false,
	error: '',
	items: [],
	count: 0,
	page: 0,
	total_pages: 0,
	filters: NO_FILTERS,
	detail: null,
	detail_loading: false,
	detail_error: '',
	detail_gone: false
});
