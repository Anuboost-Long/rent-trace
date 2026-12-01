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
		<View style={themeStyle.stack}>
			<Text style={themeStyle.date}>{TimeHelper.formatDayLong().toUpperCase()}</Text>
			<Text accessibilityRole="header" style={themeStyle.title}>
				{`${TimeHelper.greeting()}${profile?.first_name ? `, ${profile.first_name}` : ''}`}
			</Text>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 4, paddingTop: 8 },
		date: { ...Type.caption, color: color.Primary, fontWeight: '700', letterSpacing: 1.2 },
		title: { ...Type.largeTitle, color: color.Text }
	});
