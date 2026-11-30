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
		replace({ pathname: ScreenRoutes.Tab.home_screen });
	}
};

export const NavigationHelper = { navigate, push, replace, back };
