import { ScreenRoutes } from '@/constants/screen';
import { Redirect } from 'expo-router';

export default function Index() {
	return <Redirect href={ScreenRoutes.Tab.explore_screen} />;
}
