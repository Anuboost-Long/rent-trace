import { MinTouch, Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleProp, StyleSheet, Text, Pressable, ViewStyle, ActivityIndicator } from 'react-native';
import { ms } from 'react-native-size-matters';

export type ButtonProps = {
	label: string;
	onPress?: () => void;
	variant?: 'primary' | 'secondary' | 'quiet';
	pending?: boolean;
	disable?: boolean;
	buttonStyle?: StyleProp<ViewStyle>;
};

export default function Button({
	label,
	onPress,
	variant = 'primary',
	pending = false,
	disable = false,
	buttonStyle
}: Readonly<ButtonProps>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const inactive = disable || pending;
	const onFill = variant === 'primary';

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityState={{ disabled: inactive, busy: pending }}
			disabled={inactive}
			onPress={onPress}
			style={({ pressed }) => [
				themeStyle.base,
				themeStyle[variant],
				disable && themeStyle.disabled,
				pressed && themeStyle.pressed,
				buttonStyle
			]}
		>
			{pending ? (
				<ActivityIndicator color={onFill ? theme.colors.OnPrimary : theme.colors.Primary} />
			) : (
				<Text
					style={[themeStyle.text, onFill ? themeStyle.onFill : themeStyle.onSurface]}
					numberOfLines={1}
				>
					{label}
				</Text>
			)}
		</Pressable>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		base: {
			minHeight: MinTouch,
			borderRadius: Radius.control,
			paddingHorizontal: ms(16),
			alignItems: 'center',
			justifyContent: 'center'
		},
		primary: { backgroundColor: color.Primary },
		secondary: { backgroundColor: color.Surface, borderWidth: 1, borderColor: color.Border },
		quiet: { backgroundColor: 'transparent' },
		disabled: { opacity: 0.45 },
		pressed: { transform: [{ scale: 0.98 }], opacity: 0.9 },
		text: { ...font.semibold, fontSize: ms(15) },
		onFill: { color: color.OnPrimary },
		onSurface: { color: color.Primary }
	});
