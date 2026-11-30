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
	auth_profile: byEndpoint('auth/profile/'),

	listing_list: byEndpoint('public/listings/'),
	listing_detail: (id: number) => byId('public/listings', id),
	listing_photo: (id: number, fileId: number) =>
		`${BaseUrl}/public/listings/${id}/photos/${fileId}/`,

	contact_list: byEndpoint('tenant/contact-requests/'),
	contact_cancel: (id: number) => byEndpoint(`tenant/contact-requests/${id}/cancel/`),

	tenancy_list: byEndpoint('tenant/tenancies/'),
	tenancy_detail: (id: number) => byId('tenant/tenancies', id),

	notification_list: byEndpoint('notifications/'),
	notification_read: (id: number) => byEndpoint(`notifications/${id}/read/`),
	notification_read_all: byEndpoint('notifications/read-all/'),
	notification_unread_count: byEndpoint('notifications/unread-count/')
};
