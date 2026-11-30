import { ProfileBody, SignedIn, SignInBody, User } from '@/@types/auth/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, Exception, isException } from '@/api/api-helper';
import store from '@/api/store';
import { Loading } from '@/components/common/loading';

import {
	handleClearPersistStorage,
	handleSetPersistStorage,
	handleSetTokens
} from '../persist/action';
import { AuthAtom } from './jotai';

export const NOT_A_TENANT = 'not_a_tenant';

const notATenant = (): Exception => ({
	error: { status: 400, code: NOT_A_TENANT, message: NOT_A_TENANT, data: null }
});

export const handleAuthSignIn = async (body: SignInBody) => {
	const result = await ApiService({
		url: EndPoints.auth_sign_in,
		method: 'POST',
		data: body,
		authorized: false
	});
	if (isException(result)) return result;

	const signedIn: SignedIn = result.data;
	if (!signedIn.user.roles.includes('TENANT')) {
		await ApiService({
			url: EndPoints.auth_sign_out,
			method: 'POST',
			header: { Authorization: `Bearer ${signedIn.access_token}` },
			authorized: false
		});
		return notATenant();
	}

	await handleSetPersistStorage({ profile: signedIn.user });
	await handleSetTokens({ token: signedIn.access_token, refresh_token: signedIn.refresh_token });
	return null;
};

export const handleAuthForgotPassword = async (email: string) => {
	const result = await ApiService({
		url: EndPoints.auth_forgot_password,
		method: 'POST',
		data: { email },
		authorized: false
	});
	if (isException(result)) return result;
	store.set(AuthAtom, { reset_email: email });
	return null;
};

export const handleAuthUpdateProfile = async (body: ProfileBody) => {
	const result = await ApiService({
		url: EndPoints.auth_profile,
		method: 'PATCH',
		data: body
	});
	if (isException(result)) return result;
	const profile: User = result.data;
	await handleSetPersistStorage({ profile });
	return null;
};

export const handleAuthSignOut = async () => {
	Loading.show();
	await ApiService({ url: EndPoints.auth_sign_out, method: 'POST' });
	await handleClearPersistStorage();
	Loading.hide();
};
