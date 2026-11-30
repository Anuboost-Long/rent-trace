import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import ActivityBar from '@/components/common/activity-bar';
import AlertModal, { AlertRef } from '@/components/common/alert';
import LoadingModal, { loadingRef } from '@/components/common/loading';
import { DarkTheme, LightTheme } from '@/core/theme/colors';
import ThemeProvider from '@/core/theme/theme-provider';
import RootNavigation from '@/navigation/root-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Provider, useAtomValue } from 'jotai';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

function Themed() {
	const system = useColorScheme();
	const { theme } = useAtomValue(PersistAtom);
	const isDark = theme === 'dark' || (theme === 'system' && system === 'dark');

	return (
		<ThemeProvider value={isDark ? DarkTheme : LightTheme}>
			<StatusBar style={isDark ? 'light' : 'dark'} />
			<RootNavigation />
			<ActivityBar />
			<AlertModal ref={AlertRef} />
			<LoadingModal ref={loadingRef} />
		</ThemeProvider>
	);
}

export default function RootLayout() {
	return (
		<Provider store={store}>
			<SafeAreaProvider>
				<Themed />
			</SafeAreaProvider>
		</Provider>
	);
}
