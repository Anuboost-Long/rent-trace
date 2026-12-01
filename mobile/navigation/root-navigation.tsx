import { handleGetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom } from '@/api/services/persist/jotai';
import { PushTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import usePendingInvitation from '@/hooks/usePendingInvitation';
import usePushNotifications from '@/hooks/usePushNotifications';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';

export default function RootNavigation() {
	const theme = useTheme();
	const { loaded } = useAtomValue(PersistAtom);
	usePushNotifications();
	usePendingInvitation();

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
			<Stack.Screen name="(tabs)" />
			<Stack.Screen name="(main)" options={PushTransition} />
			<Stack.Screen name="(auth)" options={PushTransition} />
		</Stack>
	);
}
