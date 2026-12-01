export type User = {
	id: number;
	email: string;
	first_name: string;
	last_name: string;
	phone_number: string | null;
	auth_method: string;
	roles: string[];
	is_admin: boolean;
	picture_id: number | null;
	mfa_status?: string;
	/** The permission codes the server grants this person; absent until the profile has been refreshed. */
	permissions?: string[];
	role_names?: string[];
	email_verified_at?: string | null;
	created_at?: string;
	last_login_at?: string | null;
};

export type SignedIn = {
	token_type: string;
	access_token: string;
	expires_in: number;
	refresh_token: string;
	needs_onboarding: boolean;
	user: User;
};

export type SignInBody = { email: string; password: string };

export type Role = 'TENANT' | 'LANDLORD';

export type OnboardingBody = { first_name: string; last_name: string; role: Role };

export type SignUpBody = SignInBody & {
	first_name: string;
	last_name: string;
	role: Role;
};

export type ProfileBody = {
	first_name: string;
	last_name: string;
	phone_number: string;
};

export type Message = { detail: string };

export type ChangePasswordBody = {
	current_password: string;
	new_password: string;
	sign_out_other_devices: boolean;
	code?: string;
};
