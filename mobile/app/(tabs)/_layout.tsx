import { NotificationAtom } from '@/api/services/notification/jotai';
import BrowseHeader from '@/components/header/browse-header';
import TabHeader from '@/components/header/tab-header';
import { SystemFont } from '@/constants/font';
import { ScreenName } from '@/constants/screen';
import { ScreenTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { refreshAppData } from '@/hooks/useAppData';
import useSession from '@/hooks/useSession';
import { BottomTabHeaderProps, Tabs } from 'expo-router/js-tabs';
import { useAtomValue } from 'jotai';
import { Bell, Key, MagnifyingGlass, User } from 'phosphor-react-native';
import { useEffect } from 'react';

const ICON = 26;

export default function TabLayout() {
	const { colors } = useTheme();
	const { isAuthenticated, isTenant, isLandlord } = useSession();
	const { unread } = useAtomValue(NotificationAtom);

	useEffect(() => {
		if (isAuthenticated) refreshAppData(isTenant);
	}, [isAuthenticated, isTenant]);

	const renderTabHeader = (props: BottomTabHeaderProps) => (
		<TabHeader name={props.options.headerTitle?.toString() ?? props.options.title ?? ''} />
	);
	const iconFor = (Glyph: typeof Key, fill: boolean) =>
		function TabIcon({ focused }: Readonly<{ focused: boolean }>) {
			return (
				<Glyph
					size={ICON}
					color={focused ? colors.Primary : colors.TextTertiary}
					weight={focused ? (fill ? 'fill' : 'bold') : 'regular'}
				/>
			);
		};

	return (
		<Tabs
			screenOptions={{
				header: renderTabHeader,
				...ScreenTransition,
				tabBarActiveTintColor: colors.Primary,
				tabBarInactiveTintColor: colors.TextTertiary,
				tabBarLabelStyle: { ...SystemFont.medium, fontSize: 12 },
				tabBarStyle: { backgroundColor: colors.Surface, borderTopColor: colors.Border },
				sceneStyle: { backgroundColor: colors.Background }
			}}
		>
			<Tabs.Screen
				name={ScreenName.Tab.browse_screen}
				options={{
					title: 'Browse',
					header: () => <BrowseHeader />,
					tabBarIcon: iconFor(MagnifyingGlass, false)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.tenancy_screen}
				options={{
					title: 'Tenancy',
					headerTitle: 'Your tenancy',
					href: isLandlord ? null : undefined,
					tabBarIcon: iconFor(Key, true)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.alerts_screen}
				options={{
					title: 'Alerts',
					tabBarBadge: isAuthenticated && unread > 0 ? unread : undefined,
					tabBarBadgeStyle: { backgroundColor: colors.Primary, color: colors.OnPrimary },
					tabBarIcon: iconFor(Bell, true)
				}}
			/>
			<Tabs.Screen
				name={ScreenName.Tab.profile_screen}
				options={{ title: 'Profile', tabBarIcon: iconFor(User, true) }}
			/>
		</Tabs>
	);
}
