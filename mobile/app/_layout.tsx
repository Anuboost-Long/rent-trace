import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import ActivityBar from '@/components/common/activity-bar';
import AlertModal, { AlertRef } from '@/components/common/alert';
import ConfirmModal, { ConfirmRef } from '@/components/common/confirm';
import LoadingModal, { loadingRef } from '@/components/common/loading';
import SuccessDialog, { SuccessRef } from '@/components/common/success-dialog';
import { GoogleSans } from '@/constants/font';
import { DarkTheme, LightTheme } from '@/core/theme/colors';
import ThemeProvider from '@/core/theme/theme-provider';
import RootNavigation from '@/navigation/root-navigation';
import { useFonts } from 'expo-font';
import {
	DarkTheme as NavigationDark,
	DefaultTheme as NavigationLight,
	ThemeProvider as NavigationThemeProvider
} from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { Provider, useAtomValue } from 'jotai';
import { useEffect } from 'react';
import { Appearance, Platform, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

function Themed() {
	const system = useColorScheme();
	const { theme } = useAtomValue(PersistAtom);
	const [fontsLoaded, fontError] = useFonts(GoogleSans);
	const isDark = theme === 'dark' || (theme === 'system' && system === 'dark');
	const ready = fontsLoaded || fontError;
	const palette = isDark ? DarkTheme : LightTheme;
	const navigationTheme = {
		...(isDark ? NavigationDark : NavigationLight),
		colors: {
			...(isDark ? NavigationDark : NavigationLight).colors,
			background: palette.colors.Background,
			card: palette.colors.Background,
			border: palette.colors.Border,
			primary: palette.colors.Primary,
			text: palette.colors.Text
		}
	};

	useEffect(() => {
		if (Platform.OS !== 'web')
			Appearance.setColorScheme(theme === 'system' ? 'unspecified' : theme);
		void SystemUI.setBackgroundColorAsync(palette.colors.Background);
	}, [theme, palette.colors.Background]);

	return (
		<ThemeProvider value={palette}>
			<NavigationThemeProvider value={navigationTheme}>
				<View style={{ flex: 1, backgroundColor: palette.colors.Background }}>
					<StatusBar style={isDark ? 'light' : 'dark'} />
					{ready ? <RootNavigation /> : null}
					<ActivityBar />
					<AlertModal ref={AlertRef} />
					<SuccessDialog ref={SuccessRef} />
					<ConfirmModal ref={ConfirmRef} />
					<LoadingModal ref={loadingRef} />
				</View>
			</NavigationThemeProvider>
		</ThemeProvider>
	);
}

export default function RootLayout() {
	return (
		<Provider store={store}>
			<GestureHandlerRootView style={{ flex: 1 }}>
				<SafeAreaProvider>
					<Themed />
				</SafeAreaProvider>
			</GestureHandlerRootView>
		</Provider>
	);
}
