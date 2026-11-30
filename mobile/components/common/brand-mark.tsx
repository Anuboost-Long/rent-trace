import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export default function BrandMark() {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row} accessibilityRole="header" accessibilityLabel="RentTrace">
			<View style={themeStyle.badge}>
				<Text style={themeStyle.letter}>R</Text>
			</View>
			<Text style={themeStyle.name}>RentTrace</Text>
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		row: { flexDirection: 'row', alignItems: 'center', gap: ms(10) },
		badge: {
			width: ms(32),
			height: ms(32),
			borderRadius: Radius.control - 4,
			backgroundColor: color.Primary,
			alignItems: 'center',
			justifyContent: 'center'
		},
		letter: { ...font.bold, color: color.OnPrimary, fontSize: ms(17) },
		name: { ...font.semibold, color: color.Text, fontSize: ms(18) }
	});
