import { ListingDetail, ListingFilters, ListingPage } from '@/@types/listing/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { ListingAtom } from './jotai';

const COULD_NOT_LOAD = "We couldn't load rentals. This doesn't mean there are none.";

const paramsFor = (filters: ListingFilters, page: number) => ({
	page,
	page_size: 12,
	sort: filters.sort,
	...(filters.q.trim() && { q: filters.q.trim() }),
	...(filters.type && { type: filters.type }),
	...(filters.min_rent && { min_rent: filters.min_rent }),
	...(filters.max_rent && { max_rent: filters.max_rent })
});

let latestRequest = 0;

export const handleGetListings = async (page = 1) => {
	const request = ++latestRequest;
	const { filters } = store.get(ListingAtom);
	store.set(ListingAtom, (prev) => ({
		...prev,
		loading: page === 1,
		loading_more: page > 1,
		error: ''
	}));

	const result = await ApiService({
		url: EndPoints.listing_list,
		params: paramsFor(filters, page),
		authorized: false
	});
	if (request !== latestRequest) return;

	if (isException(result)) {
		store.set(ListingAtom, (prev) => ({
			...prev,
			loading: false,
			loading_more: false,
			error: COULD_NOT_LOAD
		}));
		return;
	}
	const data: ListingPage = result.data;
	store.set(ListingAtom, (prev) => ({
		...prev,
		loading: false,
		loading_more: false,
		items: page === 1 ? data.results : [...prev.items, ...data.results],
		count: data.count,
		page: data.page,
		total_pages: data.total_pages
	}));
};

export const handleLoadMoreListings = async () => {
	const { loading, loading_more, page, total_pages } = store.get(ListingAtom);
	if (loading || loading_more || page >= total_pages) return;
	await handleGetListings(page + 1);
};

export const handleSetListingFilters = async (filters: Partial<ListingFilters>) => {
	store.set(ListingAtom, (prev) => ({ ...prev, filters: { ...prev.filters, ...filters } }));
	await handleGetListings(1);
};

export const handleGetListing = async (id: number) => {
	store.set(ListingAtom, (prev) => ({
		...prev,
		detail: prev.detail?.id === id ? prev.detail : null,
		detail_loading: true,
		detail_error: '',
		detail_gone: false
	}));
	const result = await ApiService({ url: EndPoints.listing_detail(id), authorized: false });
	if (isException(result)) {
		const gone = result.error.status === 404;
		store.set(ListingAtom, (prev) => ({
			...prev,
			detail_loading: false,
			detail_gone: gone,
			detail_error: gone ? '' : ErrorMessage(result).title
		}));
		return;
	}
	const detail: ListingDetail = result.data;
	store.set(ListingAtom, (prev) => ({ ...prev, detail, detail_loading: false }));
};
