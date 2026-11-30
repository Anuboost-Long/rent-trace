import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type TabHeaderProp = {
	title: string;
	eyebrow?: string;
	action?: ReactNode;
};

export default function TabHeader({ title, eyebrow, action }: Readonly<TabHeaderProp>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row}>
			<View style={themeStyle.text}>
				{eyebrow ? <Text style={themeStyle.eyebrow}>{eyebrow}</Text> : null}
				<Text accessibilityRole="header" style={themeStyle.title}>
					{title}
				</Text>
			</View>
			{action}
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'flex-end',
			justifyContent: 'space-between',
			gap: ms(12)
		},
		text: { flex: 1, gap: ms(2) },
		eyebrow: { ...font.medium, color: color.TextSecondary, fontSize: ms(13) },
		title: { ...font.bold, color: color.Text, fontSize: ms(28), lineHeight: ms(34) }
	});
