export const ScreenName = {
	Index: 'index',
	Auth: {
		index: '(auth)',
		login_screen: 'login',
		sign_up_screen: 'sign-up',
		forgot_password_screen: 'forgot-password'
	},
	Tab: {
		index: '(tabs)',
		browse_screen: 'browse',
		tenancy_screen: 'tenancy',
		alerts_screen: 'alerts',
		profile_screen: 'profile'
	},
	Main: {
		index: '(main)',
		listing_screen: 'listing/[id]'
	}
};

export const ScreenRoutes = {
	Index: '/',
	Auth: {
		login_screen: '/login',
		sign_up_screen: '/sign-up',
		forgot_password_screen: '/forgot-password'
	},
	Tab: {
		browse_screen: '/browse',
		tenancy_screen: '/tenancy',
		alerts_screen: '/alerts',
		profile_screen: '/profile'
	},
	Main: {
		listing: (id: number) => `/listing/${id}`
	}
} as const;
