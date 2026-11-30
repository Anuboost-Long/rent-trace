import { handleGetListings, handleSetListingFilters } from '@/api/services/listing/action';
import { ListingAtom, NO_FILTERS } from '@/api/services/listing/jotai';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';

const DEBOUNCE_MS = 400;

export default function useListingSearch() {
	const listing = useAtomValue(ListingAtom);
	const [text, setText] = useState(listing.filters.q);

	useEffect(() => {
		handleGetListings(1);
	}, []);

	useEffect(() => {
		if (text.trim() === listing.filters.q.trim()) return;
		const timer = setTimeout(() => handleSetListingFilters({ q: text }), DEBOUNCE_MS);
		return () => clearTimeout(timer);
	}, [text, listing.filters.q]);

	const { type, min_rent, max_rent, sort } = listing.filters;
	const activeFilterCount =
		Number(min_rent !== '' || max_rent !== '') + Number(sort !== NO_FILTERS.sort);

	return {
		listing,
		text,
		setText,
		activeFilterCount,
		hasFilters: Boolean(text.trim() || type || min_rent || max_rent || sort !== NO_FILTERS.sort),
		clearAll: () => {
			setText('');
			return handleSetListingFilters(NO_FILTERS);
		}
	};
}
