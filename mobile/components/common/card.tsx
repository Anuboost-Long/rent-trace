import { Radius } from '@/constants/dimension';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type CardProp = {
	children: ReactNode;
	onPress?: () => void;
	accessibilityLabel?: string;
};

export default function Card({ children, onPress, accessibilityLabel }: Readonly<CardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	if (!onPress) return <View style={themeStyle.card}>{children}</View>;
	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
			onPress={onPress}
			style={({ pressed }) => [themeStyle.card, pressed && themeStyle.pressed]}
		>
			{children}
		</Pressable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: 1,
			borderColor: color.Border,
			padding: ms(16),
			gap: ms(12)
		},
		pressed: { opacity: 0.9, transform: [{ scale: 0.99 }] }
	});
