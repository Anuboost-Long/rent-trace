import {
	landlordNotificationRoute,
	tenantNotificationRoute
} from '@/constants/resources/notification-resource';

const TENANCY_ID = 12;

describe('notification routes for the dispute and resolve flow', () => {
	it.each([
		'CONDITION_EVIDENCE_INFO_REQUESTED',
		'CONDITION_CORRECTION_DECIDED',
		'DATA_REMOVAL_DECIDED',
		'DOCUMENT_ADDED',
		'DOCUMENT_CONFIRMATION_REQUESTED',
		'DOCUMENT_SENT_TO_ADMIN',
		'DOCUMENT_DECIDED',
		'REVIEW_CASE_DECIDED'
	])('opens the tenancy for a tenant: %s', (kind) => {
		expect(tenantNotificationRoute(kind, TENANCY_ID)).toBe(`/tenancy/${TENANCY_ID}`);
	});

	it.each([
		'CONDITION_EVIDENCE_INFO_PROVIDED',
		'CONDITION_CORRECTION_DECIDED',
		'DATA_REMOVAL_DECIDED',
		'DOCUMENT_ADDED',
		'DOCUMENT_CONFIRMATION_ANSWERED',
		'DOCUMENT_SENT_TO_ADMIN',
		'DOCUMENT_DECIDED',
		'REVIEW_CASE_DECIDED'
	])('opens the landlord tenancy for a landlord: %s', (kind) => {
		expect(landlordNotificationRoute(kind, TENANCY_ID)).toBe(`/landlord-tenancy/${TENANCY_ID}`);
	});

	it('goes nowhere when the notification has no tenancy', () => {
		expect(tenantNotificationRoute('DOCUMENT_DECIDED', null)).toBeNull();
		expect(landlordNotificationRoute('DOCUMENT_DECIDED', null)).toBeNull();
	});

	it('leaves admin-only notices without a screen', () => {
		expect(tenantNotificationRoute('DOCUMENT_ESCALATED', TENANCY_ID)).toBeNull();
		expect(landlordNotificationRoute('DATA_REMOVAL_REQUESTED', TENANCY_ID)).toBeNull();
	});
});
