import { ScreenRoutes } from '@/constants/screen';
import useSession from '@/hooks/useSession';
import { Redirect } from 'expo-router';

export default function Index() {
	const { isAuthenticated } = useSession();
	return (
		<Redirect
			href={isAuthenticated ? ScreenRoutes.Tab.home_screen : ScreenRoutes.Tab.explore_screen}
		/>
	);
}
