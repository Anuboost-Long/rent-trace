export const ScreenName = {
	Index: 'index',
	Auth: {
		index: '(auth)',
		login_screen: 'login',
		sign_up_screen: 'sign-up',
		onboarding_screen: 'onboarding',
		forgot_password_screen: 'forgot-password',
		verify_email_screen: 'verify-email',
		reset_password_screen: 'reset-password'
	},
	Tab: {
		index: '(tabs)',
		home_screen: 'home',
		explore_screen: 'explore',
		tenancy_screen: 'tenancy',
		properties_screen: 'properties',
		records_screen: 'records',
		me_screen: 'me'
	},
	Main: {
		index: '(main)',
		listing_screen: 'listing/[id]',
		tenancy_screen: 'tenancy/[id]',
		issue_screen: 'issue/[id]',
		property_screen: 'property/[id]',
		property_new_screen: 'property/new',
		property_edit_screen: 'property-edit/[id]',
		tenancies_screen: 'tenancies',
		tenancy_new_screen: 'tenancy-new',
		tenancy_edit_screen: 'tenancy-edit/[id]',
		landlord_tenancy_screen: 'landlord-tenancy/[id]',
		landlord_requests_screen: 'landlord-requests',
		invitation_accept_screen: 'invitations/accept',
		providers_screen: 'providers',
		portfolio_screen: 'portfolio',
		provider_new_screen: 'provider/new',
		provider_screen: 'provider/[id]',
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
		onboarding_screen: '/onboarding',
		forgot_password_screen: '/forgot-password'
	},
	Tab: {
		home_screen: '/home',
		explore_screen: '/explore',
		tenancy_screen: '/tenancy',
		properties_screen: '/properties',
		records_screen: '/records',
		me_screen: '/me'
	},
	Main: {
		listing: (id: number) => `/listing/${id}`,
		tenancy: (id: number) => `/tenancy/${id}`,
		issue: (id: number) => `/issue/${id}`,
		property: (id: number) => `/property/${id}`,
		property_new_screen: '/property/new',
		property_edit: (id: number) => `/property-edit/${id}`,
		tenancies_screen: '/tenancies',
		tenancy_new_screen: '/tenancy-new',
		tenancy_edit: (id: number) => `/tenancy-edit/${id}`,
		landlord_tenancy: (id: number) => `/landlord-tenancy/${id}`,
		landlord_requests_screen: '/landlord-requests',
		providers_screen: '/providers',
		portfolio_screen: '/portfolio',
		provider_new_screen: '/provider/new',
		provider: (id: number) => `/provider/${id}`,
		invitation_accept_screen: '/invitations/accept',
		notifications_screen: '/notifications',
		requests_screen: '/requests',
		edit_profile_screen: '/edit-profile',
		change_password_screen: '/change-password',
		settings_screen: '/settings',
		about_screen: '/about',
		legal_screen: '/legal'
	}
} as const;
