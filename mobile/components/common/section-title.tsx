import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type SectionTitleProp = {
	title: string;
	actionLabel?: string;
	onAction?: () => void;
};

export default function SectionTitle({ title, actionLabel, onAction }: Readonly<SectionTitleProp>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row}>
			<Text accessibilityRole="header" style={themeStyle.title}>
				{title}
			</Text>
			{actionLabel && onAction ? (
				<Pressable accessibilityRole="button" hitSlop={12} onPress={onAction}>
					<Text style={themeStyle.action}>{actionLabel}</Text>
				</Pressable>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			marginBottom: ms(10)
		},
		title: { ...font.semibold, color: color.Text, fontSize: ms(18) },
		action: { ...font.medium, color: color.Primary, fontSize: ms(14) }
	});
