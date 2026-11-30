import { Dimension, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NotificationBell from './notification-bell';

type TabHeaderProp = { name: string };

/** The large-title header the tab navigator renders, with the notification bell pinned to its right. */
export default function TabHeader({ name }: Readonly<TabHeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.container, { paddingTop: top + 8 }]}>
			<View style={themeStyle.inner}>
				<Text accessibilityRole="header" style={themeStyle.title}>
					{name}
				</Text>
				<NotificationBell />
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		container: { backgroundColor: color.Background, paddingBottom: 12 },
		inner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			minHeight: 44,
			gap: 12
		},
		title: { ...Type.largeTitle, color: color.Text, flex: 1 }
	});
