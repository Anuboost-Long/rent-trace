import {
	landlordNotificationRoute,
	tenantNotificationRoute
} from '@/constants/resources/notification-resource';

describe('tenantNotificationRoute', () => {
	it('opens the tenancy, the repair or the requests screen the web app would', () => {
		expect(tenantNotificationRoute('TENANCY_TERMS_PROPOSED', 6)).toBe('/tenancy/6');
		expect(tenantNotificationRoute('MAINTENANCE_CLOSED', 3)).toBe('/issue/3');
		expect(tenantNotificationRoute('CONTACT_REQUEST_ACCEPTED', null)).toBe('/requests');
		expect(tenantNotificationRoute('TENANCY_INVITATION_RECEIVED', null)).toBe('/tenancy');
	});

	it('goes nowhere when the target is missing or the kind is unknown', () => {
		expect(tenantNotificationRoute('TENANCY_STARTED', null)).toBeNull();
		expect(tenantNotificationRoute('SOMETHING_NEW', 1)).toBeNull();
	});
});

describe('landlordNotificationRoute', () => {
	it('opens requests, repairs and tenancies', () => {
		expect(landlordNotificationRoute('CONTACT_REQUEST_RECEIVED', null)).toBe('/landlord-requests');
		expect(landlordNotificationRoute('MAINTENANCE_REPORTED', 3)).toBe('/issue/3');
		expect(landlordNotificationRoute('CONDITION_EVIDENCE_SUBMITTED', 6)).toBe(
			'/landlord-tenancy/6'
		);
	});
});
