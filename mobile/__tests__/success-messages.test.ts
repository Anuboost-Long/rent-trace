import { EndPoints } from '@/api/api-config';
import { successTextFor } from '@/api/success-messages';

describe('successTextFor', () => {
	it('tells a person their profile was updated', () => {
		expect(successTextFor('PATCH', EndPoints.auth_profile)).toEqual({
			title: 'Profile updated',
			message: 'Your profile was updated successfully.'
		});
	});

	it('names what happened for tenant and landlord actions', () => {
		expect(successTextFor('POST', EndPoints.contact_list)?.title).toBe('Request sent');
		expect(successTextFor('POST', EndPoints.invitation_accept(4))?.title).toBe(
			'Invitation accepted'
		);
		expect(successTextFor('POST', EndPoints.landlord_tenancy_action(7, 'end'))?.title).toBe(
			'Tenancy ended'
		);
		expect(successTextFor('POST', EndPoints.landlord_documents)?.title).toBe('Paper published');
		expect(successTextFor('POST', EndPoints.maintenance_list)?.title).toBe('Repair reported');
		expect(successTextFor('DELETE', EndPoints.landlord_provider(3))?.title).toBe(
			'Tradesperson removed'
		);
	});

	it('ignores a query string', () => {
		expect(successTextFor('PATCH', `${EndPoints.auth_profile}?x=1`)?.title).toBe('Profile updated');
	});

	it('stays silent for reads and for background calls', () => {
		expect(successTextFor('GET', EndPoints.auth_profile)).toBeNull();
		expect(successTextFor('POST', EndPoints.auth_sign_in)).toBeNull();
		expect(successTextFor('POST', EndPoints.auth_refresh)).toBeNull();
		expect(successTextFor('POST', EndPoints.notification_read(9))).toBeNull();
		expect(successTextFor('POST', EndPoints.notification_read_all)).toBeNull();
		expect(successTextFor('POST', EndPoints.notification_devices)).toBeNull();
	});
});
