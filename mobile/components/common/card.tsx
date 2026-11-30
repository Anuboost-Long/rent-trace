import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

type CardProp = {
	children: ReactNode;
	onPress?: () => void | Promise<unknown>;
	accessibilityLabel?: string;
	padded?: boolean;
};

export default function Card({
	children,
	onPress,
	accessibilityLabel,
	padded = true
}: Readonly<CardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const style = [themeStyle.card, padded && themeStyle.padded];
	if (!onPress) return <View style={style}>{children}</View>;
	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			onPress={onPress}
			accessibilityLabel={accessibilityLabel}
			style={style}
		>
			{children}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		padded: { padding: 16, gap: 12 }
	});
