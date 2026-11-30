import { handleGetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom } from '@/api/services/persist/jotai';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';

export default function RootNavigation() {
	const theme = useTheme();
	const { loaded, isAuthenticated } = useAtomValue(PersistAtom);

	useEffect(() => {
		handleGetPersistStorage();
	}, []);

	useEffect(() => {
		if (loaded) SplashScreen.hideAsync();
	}, [loaded]);

	if (!loaded) return null;

	return (
		<Stack
			screenOptions={{
				headerShown: false,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen name="index" />
			<Stack.Protected guard={isAuthenticated}>
				<Stack.Screen name="(tabs)" />
				<Stack.Screen name="(main)" />
			</Stack.Protected>
			<Stack.Protected guard={!isAuthenticated}>
				<Stack.Screen name="(auth)" />
			</Stack.Protected>
		</Stack>
	);
}
