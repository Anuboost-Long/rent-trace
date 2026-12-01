import { Paged } from '@/@types/landlord/type';
import { ApiService } from '@/api/api-helper';
import { emptyPaged, hasMore, loadPaged } from '@/api/services/landlord/paged';
import store from '@/api/store';
import { atom } from 'jotai';

jest.mock('@/api/api-helper', () => ({
	ApiService: jest.fn(),
	isException: (value: { error?: unknown }) => 'error' in value
}));

const page = (results: number[], pageNumber: number) => ({
	data: { results, count: 4, page: pageNumber, page_size: 2, total_pages: 2 }
});

describe('paged lists', () => {
	const target = atom<Paged<number>>(emptyPaged<number>());

	beforeEach(() => {
		store.set(target, emptyPaged<number>());
		(ApiService as jest.Mock).mockReset();
	});

	it('replaces the list on page 1 and adds to it on later pages', async () => {
		(ApiService as jest.Mock)
			.mockResolvedValueOnce(page([1, 2], 1))
			.mockResolvedValueOnce(page([3, 4], 2));
		await loadPaged(target, 'url', { q: 'x' });
		expect(store.get(target).items).toEqual([1, 2]);
		expect(hasMore(store.get(target))).toBe(true);
		await loadPaged(target, 'url', { q: 'x' }, 2);
		expect(store.get(target).items).toEqual([1, 2, 3, 4]);
		expect(hasMore(store.get(target))).toBe(false);
	});

	it('leaves out empty search values from the request', async () => {
		(ApiService as jest.Mock).mockResolvedValueOnce(page([], 1));
		await loadPaged(target, 'url', {
			q: '',
			status: undefined,
			category: 'PLUMBING'
		});
		expect((ApiService as jest.Mock).mock.calls[0][0].params).toEqual({
			category: 'PLUMBING',
			page: 1
		});
	});

	it('keeps what was loaded and shows the error when a page fails', async () => {
		(ApiService as jest.Mock).mockResolvedValueOnce(page([1, 2], 1));
		await loadPaged(target, 'url', {});
		(ApiService as jest.Mock).mockResolvedValueOnce({
			error: { status: 500, data: { detail: 'Try later.' } }
		});
		await loadPaged(target, 'url', {}, 2);
		expect(store.get(target).items).toEqual([1, 2]);
		expect(store.get(target).error).toBe('Try later.');
		expect(store.get(target).loading_more).toBe(false);
	});
});
