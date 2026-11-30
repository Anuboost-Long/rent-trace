export const ScreenName = {
	Index: 'index',
	Auth: {
		index: '(auth)',
		login_screen: 'login',
		forgot_password_screen: 'forgot-password'
	},
	Tab: {
		index: '(tabs)',
		home_screen: 'home',
		tenancy_screen: 'tenancy',
		alerts_screen: 'alerts',
		profile_screen: 'profile'
	},
	Main: {
		index: '(main)'
	}
};

export const ScreenRoutes = {
	Index: '/',
	Auth: {
		login_screen: '/login',
		forgot_password_screen: '/forgot-password'
	},
	Tab: {
		home_screen: '/home',
		tenancy_screen: '/tenancy',
		alerts_screen: '/alerts',
		profile_screen: '/profile'
	}
} as const;
