import {
	ChangePasswordBody,
	OnboardingBody,
	ProfileBody,
	SignedIn,
	SignInBody,
	SignUpBody,
	User
} from '@/@types/auth/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, Exception, isException } from '@/api/api-helper';
import { handleUnregisterDevice } from '@/api/services/notification/device-action';
import store from '@/api/store';
import { Loading } from '@/components/common/loading';
import { Platform } from 'react-native';

import {
	handleClearPersistStorage,
	handleSetPersistStorage,
	handleSetTokens
} from '../persist/action';
import { AuthAtom } from './jotai';

export const ADMIN_ACCOUNT = 'admin_account';

const adminAccount = (): Exception => ({
	error: {
		status: 400,
		code: ADMIN_ACCOUNT,
		message: ADMIN_ACCOUNT,
		data: null
	}
});

export const handleAcceptSignIn = async (signedIn: SignedIn) => {
	if (signedIn.user.is_admin) {
		await ApiService({
			url: EndPoints.auth_sign_out,
			method: 'POST',
			header: { Authorization: `Bearer ${signedIn.access_token}` },
			authorized: false
		});
		return adminAccount();
	}

	await handleSetPersistStorage({ profile: signedIn.user });
	await handleSetTokens({
		token: signedIn.access_token,
		refresh_token: signedIn.refresh_token
	});
	await handleAuthRefreshProfile();
	return null;
};

export const handleAuthSignIn = async (body: SignInBody) => {
	const result = await ApiService({
		url: EndPoints.auth_sign_in,
		method: 'POST',
		data: body,
		authorized: false
	});
	if (isException(result)) return result;

	return handleAcceptSignIn(result.data);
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
		data: body,
		quiet: true
	});
	if (isException(result)) return result;
	const profile: User = result.data;
	await handleSetPersistStorage({ profile });
	return null;
};

export type PickedPicture = {
	uri: string;
	mimeType?: string | null;
	fileName?: string | null;
};

const pictureForm = async ({ uri, mimeType, fileName }: PickedPicture) => {
	const type = mimeType ?? 'image/jpeg';
	const name = fileName ?? `profile.${type.includes('png') ? 'png' : 'jpg'}`;
	const form = new FormData();
	if (Platform.OS === 'web') {
		form.append('file', await (await fetch(uri)).blob(), name);
	} else {
		form.append('file', { uri, name, type } as unknown as Blob);
	}
	return form;
};

const saveProfileFrom = async (result: Awaited<ReturnType<typeof ApiService>>) => {
	if (isException(result)) return result;
	await handleSetPersistStorage({ profile: result.data as User });
	return null;
};

export const handleAuthSetPicture = async (picked: PickedPicture) =>
	saveProfileFrom(
		await ApiService({
			url: EndPoints.auth_picture,
			method: 'POST',
			data: await pictureForm(picked),
			header: { 'Content-Type': 'multipart/form-data' },
			quiet: true
		})
	);

export const handleAuthRemovePicture = async () =>
	saveProfileFrom(await ApiService({ url: EndPoints.auth_picture, method: 'DELETE', quiet: true }));

export const handleAuthRefreshProfile = async () =>
	saveProfileFrom(await ApiService({ url: EndPoints.auth_me }));

export const handleAuthChangePassword = async (body: ChangePasswordBody) => {
	const result = await ApiService({
		url: EndPoints.auth_change_password,
		method: 'POST',
		data: body
	});
	return isException(result) ? result : null;
};

export const handleAuthSignOut = async () => {
	Loading.show();
	await handleUnregisterDevice();
	await ApiService({ url: EndPoints.auth_sign_out, method: 'POST' });
	await handleClearPersistStorage();
	Loading.hide();
};

export const handleAuthSignUp = async (body: SignUpBody) => {
	const result = await ApiService({
		url: EndPoints.auth_sign_up,
		method: 'POST',
		data: body,
		authorized: false
	});
	if (isException(result)) return result;
	store.set(AuthAtom, (prev) => ({ ...prev, reset_email: prev.reset_email }));
	return null;
};

export const handleAuthResendVerification = async (email: string) => {
	const result = await ApiService({
		url: EndPoints.auth_resend_verification,
		method: 'POST',
		data: { email },
		authorized: false
	});
	return isException(result) ? result : null;
};

export const handleAuthOnboarding = async (body: OnboardingBody) =>
	saveProfileFrom(await ApiService({ url: EndPoints.auth_onboarding, method: 'POST', data: body }));

export const handleAuthVerifyEmail = async (token: string) => {
	const result = await ApiService({
		url: EndPoints.auth_verify_email,
		method: 'POST',
		data: { token },
		authorized: false
	});
	return isException(result) ? result : null;
};

export const handleAuthResetPassword = async (token: string, newPassword: string) => {
	const result = await ApiService({
		url: EndPoints.auth_reset_password,
		method: 'POST',
		data: { token, new_password: newPassword, sign_out_other_devices: true },
		authorized: false
	});
	return isException(result) ? result : null;
};
