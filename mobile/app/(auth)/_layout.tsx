import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';

export default function AuthLayout() {
	const theme = useTheme();
	return (
		<Stack
			screenOptions={{
				headerShown: false,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		/>
	);
}
