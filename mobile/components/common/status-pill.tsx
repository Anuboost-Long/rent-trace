import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export type PillTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

export default function StatusPill({
	label,
	tone = 'neutral'
}: Readonly<{ label: string; tone?: PillTone }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.pill, themeStyle[tone]]}>
			<Text style={[themeStyle.text, themeStyle[`${tone}Text`]]} numberOfLines={1}>
				{label}
			</Text>
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		pill: {
			alignSelf: 'flex-start',
			borderRadius: Radius.pill,
			paddingHorizontal: ms(10),
			paddingVertical: ms(4)
		},
		text: { ...font.medium, fontSize: ms(12) },
		neutral: { backgroundColor: color.SurfaceMuted },
		neutralText: { color: color.TextSecondary },
		primary: { backgroundColor: color.PrimarySoft },
		primaryText: { color: color.Primary },
		success: { backgroundColor: color.SuccessSoft },
		successText: { color: color.Success },
		warning: { backgroundColor: color.WarningSoft },
		warningText: { color: color.Warning },
		danger: { backgroundColor: color.DangerSoft },
		dangerText: { color: color.Danger }
	});
