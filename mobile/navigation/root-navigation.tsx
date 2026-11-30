import { handleGetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom } from '@/api/services/persist/jotai';
import { ScreenTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';

export default function RootNavigation() {
	const theme = useTheme();
	const { loaded } = useAtomValue(PersistAtom);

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
				...ScreenTransition,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen name="index" />
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="(main)" />
			<Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
		</Stack>
	);
}
