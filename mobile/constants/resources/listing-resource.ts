import { ListingSort, Rent } from '@/@types/listing/type';

export const PropertyTypeLabel: Record<string, string> = {
	HOUSE: 'House',
	APARTMENT: 'Apartment',
	TOWNHOUSE: 'Townhouse',
	UNIT: 'Unit',
	STUDIO: 'Studio',
	ROOM: 'Room',
	OTHER: 'Other'
};

export const UnitTypeLabel: Record<string, string> = {
	WHOLE_PROPERTY: 'Whole property',
	APARTMENT: 'Apartment',
	ROOM: 'Room',
	STUDIO: 'Studio',
	OTHER: 'Other'
};

export const OccupancyLabel: Record<string, string> = {
	VACANT: 'Available now',
	PARTIALLY_OCCUPIED: 'Partly occupied',
	OCCUPIED: 'Occupied',
	UNAVAILABLE: 'Unavailable'
};

export const SortOptions: { value: ListingSort; label: string }[] = [
	{ value: 'newest', label: 'Newest' },
	{ value: 'rent_low', label: 'Rent: low to high' },
	{ value: 'rent_high', label: 'Rent: high to low' }
];

export const TypeChips = [
	{ value: '', label: 'All' },
	...['HOUSE', 'APARTMENT', 'TOWNHOUSE', 'UNIT', 'STUDIO', 'ROOM'].map((value) => ({
		value,
		label: PropertyTypeLabel[value]
	}))
];

const PER: Record<string, string> = { WEEKLY: 'week', FORTNIGHTLY: 'fortnight', MONTHLY: 'month' };

const dollars = new Intl.NumberFormat('en-AU', {
	style: 'currency',
	currency: 'AUD',
	minimumFractionDigits: 0,
	maximumFractionDigits: 2
});

export const formatListingRent = (rent: Rent | null) =>
	rent
		? `${dollars.format(Number(rent.amount))} per ${PER[rent.frequency] ?? 'week'}`
		: 'Rent on request';
