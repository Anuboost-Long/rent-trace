export const BaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL ?? '';
export const ApiKey = process.env.EXPO_PUBLIC_API_KEY ?? '';

export const SuccessStatus = [200, 201, 202, 204];
export const UnauthorizedStatus = [401];

const byEndpoint = (path: string) => `${BaseUrl}/${path}`;
const byId = (path: string, id: string | number) => `${BaseUrl}/${path}/${id}/`;

export const EndPoints = {
	auth_sign_in: byEndpoint('auth/sign-in/'),
	auth_sign_out: byEndpoint('auth/sign-out/'),
	auth_refresh: byEndpoint('auth/refresh/'),
	auth_forgot_password: byEndpoint('auth/forgot-password/'),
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
	paper_file: (id: number, fileId: number) =>
		`${BaseUrl}/tenant/tenancies/${id}/documents/files/${fileId}/`,
	evidence_photos: (id: number, requestId: number) =>
		byEndpoint(`tenant/tenancies/${id}/condition-evidence/${requestId}/photos/`),
	maintenance_detail: (id: number) => byEndpoint(`maintenance/${id}/`),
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

	notification_list: byEndpoint('notifications/'),
	notification_read: (id: number) => byEndpoint(`notifications/${id}/read/`),
	notification_read_all: byEndpoint('notifications/read-all/'),
	notification_unread_count: byEndpoint('notifications/unread-count/')
};
