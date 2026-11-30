import { NotificationAtom } from '@/api/services/notification/jotai';
import { SystemFont } from '@/constants/font';
import useTheme from '@/core/theme/theme-context';
import { refreshAppData } from '@/hooks/useAppData';
import { Tabs } from 'expo-router';
import { useAtomValue } from 'jotai';
import { Bell, House, Key, User } from 'phosphor-react-native';
import { useEffect } from 'react';
import { ms } from 'react-native-size-matters';

const ICON = ms(24);

export default function TabLayout() {
	const { colors } = useTheme();
	const { unread } = useAtomValue(NotificationAtom);

	useEffect(() => {
		refreshAppData();
	}, []);

	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarActiveTintColor: colors.Primary,
				tabBarInactiveTintColor: colors.TextTertiary,
				tabBarLabelStyle: { ...SystemFont.medium, fontSize: ms(12) },
				tabBarStyle: {
					backgroundColor: colors.Surface,
					borderTopColor: colors.Border
				},
				sceneStyle: { backgroundColor: colors.Background }
			}}
		>
			<Tabs.Screen
				name="home"
				options={{
					title: 'Home',
					tabBarIcon: ({ focused }) => (
						<House
							size={ICON}
							color={focused ? colors.Primary : colors.TextTertiary}
							weight={focused ? 'fill' : 'regular'}
						/>
					)
				}}
			/>
			<Tabs.Screen
				name="tenancy"
				options={{
					title: 'Tenancy',
					tabBarIcon: ({ focused }) => (
						<Key
							size={ICON}
							color={focused ? colors.Primary : colors.TextTertiary}
							weight={focused ? 'fill' : 'regular'}
						/>
					)
				}}
			/>
			<Tabs.Screen
				name="alerts"
				options={{
					title: 'Alerts',
					tabBarBadge: unread > 0 ? unread : undefined,
					tabBarBadgeStyle: { backgroundColor: colors.Primary, color: colors.OnPrimary },
					tabBarIcon: ({ focused }) => (
						<Bell
							size={ICON}
							color={focused ? colors.Primary : colors.TextTertiary}
							weight={focused ? 'fill' : 'regular'}
						/>
					)
				}}
			/>
			<Tabs.Screen
				name="profile"
				options={{
					title: 'Profile',
					tabBarIcon: ({ focused }) => (
						<User
							size={ICON}
							color={focused ? colors.Primary : colors.TextTertiary}
							weight={focused ? 'fill' : 'regular'}
						/>
					)
				}}
			/>
		</Tabs>
	);
}
