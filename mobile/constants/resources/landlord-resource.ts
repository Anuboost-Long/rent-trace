import { PillTone } from '@/components/common/status-pill';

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

export const PropertyStatusLabel: Record<string, string> = {
	ACTIVE: 'Active',
	INACTIVE: 'Inactive',
	UNDER_MAINTENANCE: 'Under maintenance',
	ARCHIVED: 'Archived'
};

export const OccupancyLabel: Record<string, string> = {
	VACANT: 'Vacant',
	PARTIALLY_OCCUPIED: 'Partly occupied',
	OCCUPIED: 'Occupied',
	UNAVAILABLE: 'Unavailable'
};

export const RentFrequencyLabel: Record<string, string> = {
	WEEKLY: 'Weekly',
	FORTNIGHTLY: 'Fortnightly',
	MONTHLY: 'Monthly'
};

export const ListingStatusLabel: Record<string, string> = {
	DRAFT: 'Draft',
	AVAILABLE: 'Available',
	PARTIALLY_AVAILABLE: 'Partly available',
	FULLY_OCCUPIED: 'Fully occupied',
	UNLISTED: 'Unlisted',
	SUSPENDED: 'Suspended',
	ARCHIVED: 'Archived'
};

export const ListingStatusHint: Record<string, string> = {
	DRAFT: 'Not shown to the public yet.',
	AVAILABLE: 'Shown to the public as available to rent.',
	PARTIALLY_AVAILABLE: 'Shown to the public, with some units still available.',
	FULLY_OCCUPIED: 'Hidden from the public because every unit is taken.',
	UNLISTED: 'Hidden from the public. You can list it again any time.',
	SUSPENDED: 'Hidden by an admin.',
	ARCHIVED: 'Closed by an admin.'
};

export const ListingTone: Record<string, PillTone> = {
	DRAFT: 'neutral',
	AVAILABLE: 'success',
	PARTIALLY_AVAILABLE: 'success',
	FULLY_OCCUPIED: 'primary',
	UNLISTED: 'neutral',
	SUSPENDED: 'danger',
	ARCHIVED: 'neutral'
};

export const OccupancyTone: Record<string, PillTone> = {
	VACANT: 'warning',
	PARTIALLY_OCCUPIED: 'primary',
	OCCUPIED: 'success',
	UNAVAILABLE: 'neutral'
};

export const PUBLIC_LISTING_STATUSES = ['AVAILABLE', 'PARTIALLY_AVAILABLE'];
export const MANUAL_OCCUPANCY_STATUSES = ['VACANT', 'PARTIALLY_OCCUPIED', 'UNAVAILABLE'];

export const TenancyStatusFilters = [
	{ value: '', label: 'All' },
	{ value: 'DRAFT', label: 'Draft' },
	{ value: 'PENDING', label: 'Starting soon' },
	{ value: 'ACTIVE', label: 'Current' },
	{ value: 'ENDED', label: 'Ended' },
	{ value: 'CANCELLED', label: 'Cancelled' }
];

export const options = (labels: Record<string, string>) =>
	Object.entries(labels).map(([value, label]) => ({ value, label }));
