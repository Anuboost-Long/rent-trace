import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import * as Haptics from 'expo-haptics';
import { ReactNode, useState } from 'react';
import {
	AccessibilityRole,
	Platform,
	Pressable,
	StyleProp,
	StyleSheet,
	ViewStyle
} from 'react-native';

export type TouchableFeedback = 'fade' | 'dim' | 'scale' | 'row';

type RenderState = { pressed: boolean; busy: boolean };

export type TouchableProp = {
	children: ReactNode | ((state: RenderState) => ReactNode);
	onPress?: () => void | Promise<unknown>;
	feedback?: TouchableFeedback;
	pending?: boolean;
	disabled?: boolean;
	style?: StyleProp<ViewStyle>;
	hitSlop?: number;
	accessibilityRole?: AccessibilityRole;
	accessibilityLabel?: string;
	selected?: boolean;
	haptic?: boolean;
};

/**
 * Every tappable element in the app goes through this one. A press is always visible (fade, scale or a
 * row highlight) and felt (a light tap on scale presses). While an async onPress runs it reports busy
 * to its children and ignores further taps, so a second tap can never start a duplicate request.
 */
export default function Touchable({
	children,
	onPress,
	feedback = 'fade',
	pending = false,
	disabled = false,
	style,
	hitSlop = 8,
	accessibilityRole = 'button',
	accessibilityLabel,
	selected,
	haptic = feedback === 'scale'
}: Readonly<TouchableProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [running, setRunning] = useState(false);
	const busy = pending || running;
	const inactive = disabled || busy;

	const handlePress = () => {
		if (inactive || !onPress) return;
		if (haptic && Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
		const result = onPress();
		if (result instanceof Promise) {
			setRunning(true);
			result.finally(() => setRunning(false));
		}
	};

	return (
		<Pressable
			accessibilityRole={accessibilityRole}
			accessibilityLabel={accessibilityLabel}
			accessibilityState={{ disabled: inactive, busy, selected }}
			hitSlop={hitSlop}
			disabled={!onPress}
			onPress={handlePress}
			style={({ pressed }) => [style, pressed && !inactive && themeStyle[feedback]]}
		>
			{({ pressed }) => (typeof children === 'function' ? children({ pressed, busy }) : children)}
		</Pressable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		fade: { opacity: 0.55 },
		dim: { opacity: 0.85 },
		scale: { opacity: 0.92, transform: [{ scale: 0.97 }] },
		row: { backgroundColor: color.SurfaceMuted }
	});
