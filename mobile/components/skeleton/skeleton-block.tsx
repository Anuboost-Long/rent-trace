import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, DimensionValue, StyleSheet } from 'react-native';

type SkeletonBlockProp = {
	height: number;
	width?: DimensionValue;
	radius?: number;
};

export default function SkeletonBlock({
	height,
	width = '100%',
	radius = 12
}: Readonly<SkeletonBlockProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [opacity] = useState(() => new Animated.Value(1));

	useEffect(() => {
		let loop: Animated.CompositeAnimation | undefined;
		AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
			if (reduce) return;
			loop = Animated.loop(
				Animated.sequence([
					Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
					Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true })
				])
			);
			loop.start();
		});
		return () => loop?.stop();
	}, [opacity]);

	return (
		<Animated.View style={[themeStyle.block, { height, width, borderRadius: radius, opacity }]} />
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({ block: { backgroundColor: color.SurfaceMuted } });
