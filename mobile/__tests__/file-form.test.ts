import { buildForm, fileSize } from '@/utils/file-helper';

describe('buildForm', () => {
	it('adds fields that have a value and skips empty ones', async () => {
		const form = await buildForm({
			title: 'Notice',
			description: '',
			unit_id: 3,
			caption: undefined,
			note: null
		});
		const keys = [...(form as unknown as { keys: () => Iterable<string> }).keys()];
		expect(keys.sort()).toEqual(['title', 'unit_id']);
	});
});

describe('fileSize', () => {
	it('shows kilobytes under a megabyte and megabytes above', () => {
		expect(fileSize(500)).toBe('1 KB');
		expect(fileSize(250_000)).toBe('250 KB');
		expect(fileSize(2_500_000)).toBe('2.5 MB');
	});
});
