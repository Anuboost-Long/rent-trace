import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { WarningCircle } from 'phosphor-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type ErrorBannerProp = {
	title: string;
	message?: string;
	onRetry?: () => void;
};

export default function ErrorBanner({ title, message, onRetry }: Readonly<ErrorBannerProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View accessibilityRole="alert" style={themeStyle.box}>
			<WarningCircle size={ms(20)} color={theme.colors.Danger} weight="fill" />
			<View style={themeStyle.body}>
				<Text style={themeStyle.title}>{title}</Text>
				{message ? <Text style={themeStyle.message}>{message}</Text> : null}
				{onRetry ? (
					<Pressable accessibilityRole="button" hitSlop={12} onPress={onRetry}>
						<Text style={themeStyle.retry}>Try again</Text>
					</Pressable>
				) : null}
			</View>
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		box: {
			flexDirection: 'row',
			gap: ms(10),
			backgroundColor: color.DangerSoft,
			borderRadius: Radius.control,
			padding: ms(14)
		},
		body: { flex: 1, gap: ms(2) },
		title: { ...font.semibold, color: color.Danger, fontSize: ms(14), lineHeight: ms(20) },
		message: { ...font.regular, color: color.Danger, fontSize: ms(13), lineHeight: ms(18) },
		retry: { ...font.semibold, color: color.Danger, fontSize: ms(14), marginTop: ms(6) }
	});
