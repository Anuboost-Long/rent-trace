import Header from '@/components/header/header';
import { ScreenName } from '@/constants/screen';
import { ScreenTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';

export default function MainLayout() {
	const theme = useTheme();
	return (
		<Stack
			screenOptions={{
				header: (props) => <Header title={props.options.title} hasBack />,
				...ScreenTransition,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen name={ScreenName.Main.listing_screen} options={{ title: 'Rental' }} />
		</Stack>
	);
}
