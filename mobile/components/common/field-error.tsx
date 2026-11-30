import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text } from 'react-native';
import { ms } from 'react-native-size-matters';

export default function FieldError({ message }: Readonly<{ message?: string }>) {
	const { themeStyle } = useThemeStyle(styles);
	if (!message) return null;
	return (
		<Text accessibilityRole="alert" style={themeStyle.message}>
			{message}
		</Text>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		message: {
			...font.regular,
			color: color.Danger,
			fontSize: ms(13),
			lineHeight: ms(18),
			marginTop: ms(6)
		}
	});
