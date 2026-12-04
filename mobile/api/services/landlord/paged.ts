import { Paged } from '@/@types/landlord/type';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';
import { PrimitiveAtom } from 'jotai';

export const emptyPaged = <T>(): Paged<T> => ({
	items: [],
	count: 0,
	page: 0,
	total_pages: 0,
	loading: false,
	loading_more: false,
	error: ''
});

type Query = Record<string, string | number | undefined>;

type Page<T> = {
	results: T[];
	count: number;
	page: number;
	total_pages: number;
};

/** Loads one page of a paginated list into its atom. Page 1 replaces the list, later pages are added. */
export const loadPaged = async <T>(
	target: PrimitiveAtom<Paged<T>>,
	url: string,
	query: Query,
	page = 1
) => {
	store.set(target, (prev) => ({
		...prev,
		loading: page === 1,
		loading_more: page > 1,
		error: ''
	}));
	const result = await ApiService({
		url,
		params: Object.fromEntries(
			Object.entries({ ...query, page }).filter(
				([, value]) => value !== undefined && String(value) !== ''
			)
		)
	});
	if (isException(result)) {
		store.set(target, (prev) => ({
			...prev,
			loading: false,
			loading_more: false,
			error: ErrorMessage(result).title
		}));
		return;
	}
	const data = result.data as Page<T>;
	store.set(target, (prev) => ({
		items: page === 1 ? data.results : [...prev.items, ...data.results],
		count: data.count,
		page: data.page,
		total_pages: data.total_pages,
		loading: false,
		loading_more: false,
		error: ''
	}));
};

export const hasMore = <T>(list: Paged<T>) => list.page < list.total_pages;
