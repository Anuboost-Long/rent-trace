import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import { ScreenRoutes } from '@/constants/screen';
import { router } from 'expo-router';

type Navigation = {
	pathname: string;
	params?: Record<string, string>;
};

const navigate = ({ pathname, params }: Navigation) =>
	router.navigate({ pathname: pathname as never, params });

const push = ({ pathname, params }: Navigation) =>
	router.push({ pathname: pathname as never, params });

const replace = ({ pathname, params }: Navigation) =>
	router.replace({ pathname: pathname as never, params });

const back = () => {
	if (router.canGoBack()) {
		router.back();
	} else {
		replace({ pathname: ScreenRoutes.Tab.explore_screen });
	}
};

/** Opens the log in modal, which returns to `redirect` afterwards. */
const login = (redirect?: string) =>
	push({ pathname: ScreenRoutes.Auth.login_screen, params: redirect ? { redirect } : undefined });

const signUp = (redirect?: string) =>
	push({ pathname: ScreenRoutes.Auth.sign_up_screen, params: redirect ? { redirect } : undefined });

/** Goes to a screen that needs an account; guests are sent to log in and brought back. */
const authNavigate = ({ pathname, params }: Navigation) => {
	if (store.get(PersistAtom).isAuthenticated) return push({ pathname, params });
	const query = params ? `?${new URLSearchParams(params).toString()}` : '';
	login(`${pathname}${query}`);
};

/** After signing in: back to where the person was, or the Browse tab. */
const afterSignIn = (redirect?: string) => {
	if (redirect) router.dismissTo(redirect as never);
	else router.dismissTo(ScreenRoutes.Tab.explore_screen as never);
};

export const NavigationHelper = {
	navigate,
	push,
	replace,
	back,
	login,
	signUp,
	authNavigate,
	afterSignIn
};
