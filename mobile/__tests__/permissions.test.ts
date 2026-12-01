import { Permission, hasPermission } from '@/constants/permissions';

describe('hasPermission', () => {
	it('allows what the person was granted', () => {
		expect(hasPermission(['properties.create'], Permission.PropertyCreate)).toBe(true);
	});

	it('refuses what the person was not granted', () => {
		expect(hasPermission(['properties.view'], Permission.PropertyCreate)).toBe(false);
		expect(hasPermission([], Permission.PropertyUpdate)).toBe(false);
	});

	it('hides nothing while the list has not loaded', () => {
		expect(hasPermission(undefined, Permission.TenancyCreate)).toBe(true);
	});
});
