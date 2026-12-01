import { changeRequestsFrom } from '@/api/services/tenancy/change-requests';

const correction = {
	id: 1,
	record_id: 7,
	status: 'PENDING_REVIEW',
	current_title: 'Kitchen benchtop',
	proposed_description: 'Chipped near the sink',
	submitted_at: '2026-11-01T00:00:00Z',
	admin_reason: null,
	requester_side: 'LANDLORD' as const
};
const removal = {
	id: 2,
	status: 'APPROVED',
	items: [{ record_id: 9, title: null }],
	reason: 'Fixed in October',
	submitted_at: '2026-11-05T00:00:00Z',
	admin_reason: 'Agreed',
	requester_side: 'TENANT' as const
};

describe('changeRequestsFrom', () => {
	it('puts the newest request first and names each kind', () => {
		const rows = changeRequestsFrom([correction], [removal]);
		expect(rows.map((row) => row.key)).toEqual(['removal-2', 'correction-1']);
		expect(rows[0].heading).toBe('Removal of a note');
		expect(rows[1].heading).toBe('Correction to Kitchen benchtop');
	});

	it('keeps which record each request is about and who asked', () => {
		const rows = changeRequestsFrom([correction], [removal]);
		expect(rows[1].record_ids).toEqual([7]);
		expect(rows[1].requester_side).toBe('LANDLORD');
		expect(rows[0].record_ids).toEqual([9]);
	});
});
