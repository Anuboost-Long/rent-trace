import NotificationBell from '@/components/header/notification-bell';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { StyleSheet, Text, View } from 'react-native';

export default function HomeGreeting() {
	const { themeStyle } = useThemeStyle(styles);
	const { profile } = useSession();
	return (
		<View style={themeStyle.row}>
			<View style={themeStyle.stack}>
				<Text style={themeStyle.date}>{TimeHelper.formatDayLong().toUpperCase()}</Text>
				<Text accessibilityRole="header" style={themeStyle.title} numberOfLines={2}>
					{`${TimeHelper.greeting()}${profile?.first_name ? `, ${profile.first_name}` : ''}`}
				</Text>
			</View>
			<NotificationBell />
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingTop: 4 },
		stack: { flex: 1, gap: 4 },
		date: { ...Type.caption, color: color.Primary, fontWeight: '700', letterSpacing: 1.2 },
		title: { ...Type.largeTitle, color: color.Text }
	});
