import { SignedIn } from '@/@types/auth/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, Exception, isException } from '@/api/api-helper';
import { supabase } from '@/utils/supabase-client';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { handleAcceptSignIn } from './action';

WebBrowser.maybeCompleteAuthSession();

export const GOOGLE_UNAVAILABLE = 'google_unavailable';
export const GOOGLE_FAILED = 'google_failed';

export type GoogleOutcome = { status: 'cancelled' } | { status: 'signed_in'; onboarding: boolean };

const failure = (code: string): Exception => ({
	error: { status: 400, code, message: code, data: null }
});

export const googleIsSetUp = supabase !== null;

export const handleGoogleSignIn = async (): Promise<GoogleOutcome | Exception> => {
	if (!supabase) return failure(GOOGLE_UNAVAILABLE);

	const redirectTo = Linking.createURL('google-callback');
	const started = await supabase.auth.signInWithOAuth({
		provider: 'google',
		options: { redirectTo, skipBrowserRedirect: true }
	});
	if (started.error || !started.data.url) return failure(GOOGLE_FAILED);

	const browser = await WebBrowser.openAuthSessionAsync(started.data.url, redirectTo);
	if (browser.type !== 'success') return { status: 'cancelled' };

	const code = Linking.parse(browser.url).queryParams?.code;
	if (typeof code !== 'string') return failure(GOOGLE_FAILED);

	const exchanged = await supabase.auth.exchangeCodeForSession(code);
	await supabase.auth.signOut({ scope: 'local' });
	if (exchanged.error || !exchanged.data.session) return failure(GOOGLE_FAILED);

	const result = await ApiService({
		url: EndPoints.auth_google,
		method: 'POST',
		data: { access_token: exchanged.data.session.access_token },
		authorized: false
	});
	if (isException(result)) return result;

	const signedIn: SignedIn = result.data;
	const rejected = await handleAcceptSignIn(signedIn);
	return rejected ?? { status: 'signed_in', onboarding: signedIn.needs_onboarding };
};
