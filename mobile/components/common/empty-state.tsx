import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type EmptyStateProp = { title: string; message?: string };

export default function EmptyState({ title, message }: Readonly<EmptyStateProp>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.box}>
			<Text style={themeStyle.title}>{title}</Text>
			{message ? <Text style={themeStyle.message}>{message}</Text> : null}
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		box: {
			borderRadius: Radius.card,
			borderWidth: 1,
			borderStyle: 'dashed',
			borderColor: color.Border,
			padding: ms(20),
			gap: ms(4)
		},
		title: { ...font.semibold, color: color.Text, fontSize: ms(15) },
		message: { ...font.regular, color: color.TextSecondary, fontSize: ms(14), lineHeight: ms(20) }
	});
