import { ButtonHeight, Radius, paddedForIcon } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { ActivityIndicator, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import Touchable from './touchable';

export type ButtonVariant = 'primary' | 'tonal' | 'quiet' | 'danger';

const SIDE_PADDING = 20;

export type ButtonProps = {
	label: string;
	onPress?: () => void | Promise<unknown>;
	variant?: ButtonVariant;
	pending?: boolean;
	disable?: boolean;
	icon?: Icon;
	iconAt?: 'start' | 'end';
	buttonStyle?: StyleProp<ViewStyle>;
};

export default function Button({
	label,
	onPress,
	variant = 'primary',
	pending = false,
	disable = false,
	icon: Glyph,
	iconAt = 'start',
	buttonStyle
}: Readonly<ButtonProps>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const labelColor =
		variant === 'primary'
			? theme.colors.OnPrimary
			: variant === 'danger'
				? theme.colors.Danger
				: theme.colors.Primary;
	const icon = Glyph ? <Glyph size={22} color={labelColor} /> : null;

	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			onPress={onPress}
			pending={pending}
			disabled={disable}
			accessibilityLabel={label}
			style={[
				themeStyle.base,
				paddedForIcon(SIDE_PADDING, Boolean(Glyph), iconAt),
				themeStyle[variant],
				disable && themeStyle.disabled,
				buttonStyle
			]}
		>
			{({ busy }) =>
				busy ? (
					<ActivityIndicator color={labelColor} />
				) : (
					<>
						{iconAt === 'start' ? icon : null}
						<Text style={[themeStyle.label, { color: labelColor }]} numberOfLines={1}>
							{label}
						</Text>
						{iconAt === 'end' ? icon : null}
					</>
				)
			}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		base: {
			height: ButtonHeight,
			borderRadius: Radius.control,
			flexDirection: 'row',
			gap: 8,
			alignItems: 'center',
			justifyContent: 'center'
		},
		primary: { backgroundColor: color.Primary },
		tonal: { backgroundColor: color.PrimarySoft },
		quiet: { backgroundColor: 'transparent' },
		danger: { backgroundColor: color.DangerSoft },
		disabled: { opacity: 0.4 },
		label: { ...Type.headline }
	});
