export const BaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';
export const ApiKey = process.env.EXPO_PUBLIC_API_KEY ?? '';

export const SuccessStatus = [200, 201, 202, 204];
export const UnauthorizedStatus = [401];

const byEndpoint = (path: string) => `${BaseUrl}/${path}`;
const byId = (path: string, id: string | number) => `${BaseUrl}/${path}/${id}/`;

export const EndPoints = {
	auth_sign_in: byEndpoint('auth/sign-in/'),
	locations_suburbs: byEndpoint('locations/suburbs/'),
	auth_google: byEndpoint('auth/google/'),
	auth_onboarding: byEndpoint('auth/onboarding/'),
	auth_sign_out: byEndpoint('auth/sign-out/'),
	auth_refresh: byEndpoint('auth/refresh/'),
	auth_forgot_password: byEndpoint('auth/forgot-password/'),
	auth_verify_email: byEndpoint('auth/verify-email/'),
	auth_reset_password: byEndpoint('auth/reset-password/'),
	auth_sign_up: byEndpoint('auth/sign-up/'),
	auth_resend_verification: byEndpoint('auth/resend-verification/'),
	auth_me: byEndpoint('auth/me/'),
	auth_change_password: byEndpoint('auth/change-password/'),
	auth_profile: byEndpoint('auth/profile/'),
	auth_picture: byEndpoint('auth/profile/picture/'),
	user_picture: (id: number, version: number) =>
		`${BaseUrl}/auth/users/${id}/picture/?v=${version}`,

	listing_list: byEndpoint('public/listings/'),
	listing_detail: (id: number) => byId('public/listings', id),
	listing_photo: (id: number, fileId: number) =>
		`${BaseUrl}/public/listings/${id}/photos/${fileId}/`,

	contact_list: byEndpoint('tenant/contact-requests/'),
	contact_cancel: (id: number) => byEndpoint(`tenant/contact-requests/${id}/cancel/`),

	tenancy_invitations: byEndpoint('tenant/invitations/'),
	invitation_accept: (id: number) => byEndpoint(`tenant/invitations/${id}/accept/`),
	invitation_decline: (id: number) => byEndpoint(`tenant/invitations/${id}/decline/`),
	invitation_preview: byEndpoint('tenant/invitations/preview/'),
	invitation_accept_by_token: byEndpoint('tenant/invitations/accept/'),
	invitation_decline_by_token: byEndpoint('tenant/invitations/decline/'),
	tenancy_list: byEndpoint('tenant/tenancies/'),
	tenancy_detail: (id: number) => byId('tenant/tenancies', id),

	tenancy_providers: (id: number) => byEndpoint(`tenant/tenancies/${id}/providers/`),
	tenancy_evidence: (id: number) => byEndpoint(`tenant/tenancies/${id}/condition-evidence/`),
	tenancy_corrections: (id: number) => byEndpoint(`tenant/tenancies/${id}/condition-corrections/`),
	tenancy_removals: (id: number) => byEndpoint(`tenant/tenancies/${id}/removal-requests/`),
	evidence_action: (id: number, requestId: number, action: 'respond' | 'cancel' | 'escalate') =>
		byEndpoint(`tenant/tenancies/${id}/condition-evidence/${requestId}/${action}/`),
	evidence_photo: (id: number, fileId: number) =>
		`${BaseUrl}/tenant/tenancies/${id}/condition-evidence/photos/${fileId}/`,
	correction_cancel: (id: number, requestId: number) =>
		byEndpoint(`tenant/tenancies/${id}/condition-corrections/${requestId}/cancel/`),
	removal_cancel: (id: number, requestId: number) =>
		byEndpoint(`tenant/tenancies/${id}/removal-requests/${requestId}/cancel/`),
	tenancy_term_answer: (id: number, changeId: number, answer: 'approve' | 'decline') =>
		byEndpoint(`tenant/tenancies/${id}/changes/${changeId}/${answer}/`),
	tenancy_invite: (id: number) => byEndpoint(`tenant/tenancies/${id}/invitations/`),
	tenancy_invite_withdraw: (id: number, invitationId: number) =>
		byEndpoint(`tenant/tenancies/${id}/invitations/${invitationId}/withdraw/`),
	paper_versions: (id: number, documentId: number) =>
		byEndpoint(`tenant/tenancies/${id}/documents/${documentId}/versions/`),
	paper_escalate: (id: number, versionId: number) =>
		byEndpoint(`tenant/tenancies/${id}/documents/versions/${versionId}/escalate/`),
	paper_answer_admin: (id: number, versionId: number) =>
		byEndpoint(`tenant/tenancies/${id}/documents/versions/${versionId}/answer-admin/`),
	paper_file: (id: number, fileId: number) =>
		`${BaseUrl}/tenant/tenancies/${id}/documents/files/${fileId}/`,
	evidence_photos: (id: number, requestId: number) =>
		byEndpoint(`tenant/tenancies/${id}/condition-evidence/${requestId}/photos/`),
	maintenance_detail: (id: number) => byEndpoint(`maintenance/${id}/`),
	maintenance_step: (
		id: number,
		step: 'acknowledge' | 'start' | 'assignment' | 'assignment/complete' | 'close'
	) => byEndpoint(`maintenance/${id}/${step}/`),
	maintenance_closure: (id: number) => byEndpoint(`maintenance/${id}/closure/`),
	maintenance_closure_withdraw: (id: number) => byEndpoint(`maintenance/${id}/closure/withdraw/`),
	maintenance_closure_answer: (id: number, proposalId: number, answer: 'approve' | 'reject') =>
		byEndpoint(`maintenance/${id}/closure/${proposalId}/${answer}/`),
	maintenance_photo: (id: number, fileId: number) =>
		`${BaseUrl}/maintenance/${id}/photos/${fileId}/`,
	maintenance_photos: (issueId: number) => byEndpoint(`maintenance/${issueId}/photos/`),
	maintenance_categories: byEndpoint('maintenance/categories/'),
	paper_confirm: (id: number, versionId: number) =>
		byEndpoint(`tenant/tenancies/${id}/documents/versions/${versionId}/confirm/`),
	paper_flag: (id: number, versionId: number) =>
		byEndpoint(`tenant/tenancies/${id}/documents/versions/${versionId}/flag/`),

	maintenance_list: byEndpoint('maintenance/'),
	tenancy_documents: (id: number) => byEndpoint(`tenant/tenancies/${id}/documents/`),

	landlord_overview: byEndpoint('landlord/overview/'),
	landlord_properties: byEndpoint('landlord/properties/'),
	landlord_property: (id: number) => byEndpoint(`landlord/properties/${id}/`),
	landlord_property_listing: (id: number) => byEndpoint(`landlord/properties/${id}/listing/`),
	landlord_units: (id: number) => byEndpoint(`landlord/properties/${id}/units/`),
	landlord_unit: (id: number, unitId: number) =>
		byEndpoint(`landlord/properties/${id}/units/${unitId}/`),
	landlord_unit_occupancy: (id: number, unitId: number) =>
		byEndpoint(`landlord/properties/${id}/units/${unitId}/occupancy/`),
	landlord_property_files: (id: number) => byEndpoint(`landlord/properties/${id}/files/`),
	landlord_property_file: (id: number, fileId: number) =>
		byEndpoint(`landlord/properties/${id}/files/${fileId}/`),
	landlord_property_file_content: (id: number, fileId: number) =>
		`${BaseUrl}/landlord/properties/${id}/files/${fileId}/content/`,
	landlord_unit_files: (id: number, unitId: number) =>
		byEndpoint(`landlord/properties/${id}/units/${unitId}/files/`),
	landlord_unit_file: (id: number, unitId: number, fileId: number) =>
		byEndpoint(`landlord/properties/${id}/units/${unitId}/files/${fileId}/`),
	landlord_unit_file_content: (id: number, unitId: number, fileId: number) =>
		`${BaseUrl}/landlord/properties/${id}/units/${unitId}/files/${fileId}/content/`,
	landlord_tenancies: byEndpoint('landlord/tenancies/'),
	landlord_tenancy: (id: number) => byEndpoint(`landlord/tenancies/${id}/`),
	landlord_tenancy_action: (id: number, action: 'activate' | 'end' | 'cancel') =>
		byEndpoint(`landlord/tenancies/${id}/${action}/`),
	landlord_tenancy_invite: (id: number) => byEndpoint(`landlord/tenancies/${id}/invitations/`),
	landlord_invitation_action: (
		id: number,
		invitationId: number,
		action: 'approve' | 'decline' | 'resend' | 'revoke'
	) => byEndpoint(`landlord/tenancies/${id}/invitations/${invitationId}/${action}/`),
	landlord_change_withdraw: (id: number, changeId: number) =>
		byEndpoint(`landlord/tenancies/${id}/changes/${changeId}/withdraw/`),
	landlord_providers: byEndpoint('landlord/providers/'),
	landlord_provider: (id: number) => byEndpoint(`landlord/providers/${id}/`),
	landlord_provider_categories: byEndpoint('landlord/providers/categories/'),
	landlord_evidence: byEndpoint('landlord/condition-evidence/'),
	landlord_evidence_action: (
		id: number,
		action: 'approve' | 'reject' | 'request-information' | 'escalate'
	) => byEndpoint(`landlord/condition-evidence/${id}/${action}/`),
	landlord_evidence_answer_admin: (id: number) =>
		byEndpoint(`landlord/condition-evidence/${id}/answer-admin/`),
	landlord_evidence_photo: (fileId: number) =>
		`${BaseUrl}/landlord/condition-evidence/photos/${fileId}/`,
	landlord_corrections: byEndpoint('landlord/condition-corrections/'),
	landlord_removals: byEndpoint('landlord/removal-requests/'),
	landlord_correction_cancel: (id: number) =>
		byEndpoint(`landlord/condition-corrections/${id}/cancel/`),
	landlord_removal_cancel: (id: number) => byEndpoint(`landlord/removal-requests/${id}/cancel/`),
	landlord_rent_timeline: byEndpoint('landlord/overview/rent-timeline/'),
	landlord_conditions: byEndpoint('landlord/conditions/'),
	landlord_condition: (id: number) => byEndpoint(`landlord/conditions/${id}/`),
	landlord_documents: byEndpoint('landlord/documents/'),
	landlord_document_versions: (id: number) => byEndpoint(`landlord/documents/${id}/versions/`),
	landlord_document_escalate: (id: number, versionId: number) =>
		byEndpoint(`landlord/documents/${id}/versions/${versionId}/escalate/`),
	landlord_document_answer_admin: (id: number, versionId: number) =>
		byEndpoint(`landlord/documents/${id}/versions/${versionId}/answer-admin/`),
	landlord_document_file: (fileId: number) => `${BaseUrl}/landlord/documents/files/${fileId}/`,
	landlord_requests: byEndpoint('landlord/contact-requests/'),
	landlord_request_action: (id: number, action: 'accept' | 'decline' | 'revoke') =>
		byEndpoint(`landlord/contact-requests/${id}/${action}/`),

	notification_devices: byEndpoint('notifications/devices/'),
	notification_list: byEndpoint('notifications/'),
	notification_read: (id: number) => byEndpoint(`notifications/${id}/read/`),
	notification_read_all: byEndpoint('notifications/read-all/'),
	notification_unread_count: byEndpoint('notifications/unread-count/')
};
