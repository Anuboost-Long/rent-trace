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
		explore_screen: 'explore',
		tenancy_screen: 'tenancy',
		records_screen: 'records',
		me_screen: 'me'
	},
	Main: {
		index: '(main)',
		listing_screen: 'listing/[id]',
		tenancy_screen: 'tenancy/[id]',
		issue_screen: 'issue/[id]',
		notifications_screen: 'notifications',
		requests_screen: 'requests',
		edit_profile_screen: 'edit-profile',
		change_password_screen: 'change-password',
		settings_screen: 'settings',
		about_screen: 'about',
		legal_screen: 'legal'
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
		explore_screen: '/explore',
		tenancy_screen: '/tenancy',
		records_screen: '/records',
		me_screen: '/me'
	},
	Main: {
		listing: (id: number) => `/listing/${id}`,
		tenancy: (id: number) => `/tenancy/${id}`,
		issue: (id: number) => `/issue/${id}`,
		notifications_screen: '/notifications',
		requests_screen: '/requests',
		edit_profile_screen: '/edit-profile',
		change_password_screen: '/change-password',
		settings_screen: '/settings',
		about_screen: '/about',
		legal_screen: '/legal'
	}
} as const;
