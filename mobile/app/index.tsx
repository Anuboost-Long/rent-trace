import { PersistAtom } from '@/api/services/persist/jotai';
import { ScreenRoutes } from '@/constants/screen';
import { Redirect } from 'expo-router';
import { useAtomValue } from 'jotai';

export default function Index() {
	const { isAuthenticated } = useAtomValue(PersistAtom);
	return (
		<Redirect
			href={isAuthenticated ? ScreenRoutes.Tab.home_screen : ScreenRoutes.Auth.login_screen}
		/>
	);
}
