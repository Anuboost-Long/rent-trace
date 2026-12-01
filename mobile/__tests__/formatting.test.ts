import { changedTerms, rentOf } from '@/constants/resources/tenancy-detail-resource';
import { formatMoney, formatRent } from '@/constants/resources/tenancy-resource';
import { Uuid } from '@/utils/uuid-helper';

describe('money', () => {
	it('formats rent with its period and falls back when unset', () => {
		expect(formatRent('650.00', 'WEEKLY')).toBe('$650 per week');
		expect(formatRent('2400', 'MONTHLY')).toBe('$2,400 per month');
		expect(formatRent(null, null)).toBe('Not set');
		expect(formatMoney('1920')).toBe('$1,920');
		expect(formatMoney(null)).toBe('Not set');
	});
});

describe('changedTerms', () => {
	const before = {
		rent_amount: '650.00',
		rent_frequency: 'WEEKLY',
		bond_amount: null
	};

	it('lists only what changed', () => {
		const rows = changedTerms({
			before,
			after: { ...before, rent_amount: '700.00' }
		});
		expect(rows).toEqual([{ label: 'Rent', before: '$650 per week', after: '$700 per week' }]);
	});

	it('is empty when nothing changed', () => {
		expect(changedTerms({ before, after: before })).toEqual([]);
	});

	it('shows unset rent as Not set', () => {
		expect(rentOf({ rent_amount: null, rent_frequency: null, bond_amount: null })).toBe('Not set');
	});
});

describe('Uuid.make', () => {
	it('makes a version 4 id that differs each time', () => {
		const pattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
		const first = Uuid.make();
		expect(first).toMatch(pattern);
		expect(Uuid.make()).not.toBe(first);
	});
});
