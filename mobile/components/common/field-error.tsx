import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text } from 'react-native';

export default function FieldError({ message }: Readonly<{ message?: string }>) {
	const { themeStyle } = useThemeStyle(styles);
	if (!message) return null;
	return (
		<Text accessibilityRole="alert" style={themeStyle.message}>
			{message}
		</Text>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({ message: { ...Type.footnote, color: color.Danger, marginTop: 6 } });
