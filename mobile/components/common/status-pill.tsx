import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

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

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		pill: {
			alignSelf: 'flex-start',
			borderRadius: Radius.pill,
			paddingHorizontal: 10,
			paddingVertical: 4
		},
		text: { ...Type.caption },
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
