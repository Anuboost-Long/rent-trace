import TabHeader from '@/components/header/tab-header';
import TabBar from '@/components/tab/tab-bar';
import { AppFont } from '@/constants/font';
import { ScreenName } from '@/constants/screen';
import { TabTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { refreshAppData } from '@/hooks/useAppData';
import useSession from '@/hooks/useSession';
import { BottomTabHeaderProps, Tabs } from 'expo-router/js-tabs';
import { Buildings, ClipboardText, Compass, House, Key, UserCircle } from 'phosphor-react-native';
import { useEffect } from 'react';

const ICON = 26;

export default function TabLayout() {
	const { colors } = useTheme();
	const { isAuthenticated, isTenant, isLandlord } = useSession();

	useEffect(() => {
		if (isAuthenticated) refreshAppData(isTenant);
	}, [isAuthenticated, isTenant]);

	const renderTabHeader = (props: BottomTabHeaderProps) => (
		<TabHeader name={props.options.headerTitle?.toString() ?? props.options.title ?? ''} />
	);
	const iconFor = (Glyph: typeof Key) =>
		function TabIcon({ focused }: Readonly<{ focused: boolean }>) {
			return (
				<Glyph
					size={ICON}
					color={focused ? colors.Primary : colors.TextTertiary}
					weight={focused ? 'fill' : 'regular'}
				/>
			);
		};

	return (
		<Tabs
			tabBar={(props) => <TabBar {...props} />}
			screenOptions={{
				header: renderTabHeader,
				...TabTransition,
				tabBarActiveTintColor: colors.Primary,
				tabBarInactiveTintColor: colors.TextTertiary,
				tabBarLabelStyle: { ...AppFont.medium, fontSize: 12 },
				tabBarStyle: {
					backgroundColor: colors.Surface,
					borderTopColor: colors.Border
				},
				sceneStyle: { backgroundColor: colors.Background }
			}}
		>
			<Tabs.Screen
				name={ScreenName.Tab.home_screen}
				options={{
					title: 'Home',
					headerShown: false,
					href: isAuthenticated ? undefined : null,
					tabBarIcon: iconFor(House)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.explore_screen}
				options={{
					title: 'Explore',
					headerShown: false,
					tabBarIcon: iconFor(Compass)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.tenancy_screen}
				options={{
					title: 'Tenancy',
					headerTitle: 'Your tenancies',
					href: isLandlord ? null : undefined,
					tabBarIcon: iconFor(Key)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.properties_screen}
				options={{
					title: 'Properties',
					headerTitle: 'Your properties',
					href: isLandlord ? undefined : null,
					tabBarIcon: iconFor(Buildings)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.records_screen}
				options={{ title: 'Records', tabBarIcon: iconFor(ClipboardText) }}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.me_screen}
				options={{ title: 'Me', tabBarIcon: iconFor(UserCircle) }}
			/>
		</Tabs>
	);
}
