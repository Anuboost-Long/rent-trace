import { ActivityAtom } from '@/api/services/activity/jotai';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Dimensions, StyleSheet, View } from 'react-native';

const SHOW_AFTER_MS = 150;
const BAR_WIDTH = Dimensions.get('window').width * 0.4;

/** A thin bar across the top of the screen while any API call is in flight. */
export default function ActivityBar() {
	const { themeStyle } = useThemeStyle(styles);
	const { calls } = useAtomValue(ActivityAtom);
	const [visible, setVisible] = useState(false);
	const [travel] = useState(() => new Animated.Value(0));
	const [reduceMotion, setReduceMotion] = useState(false);

	useEffect(() => {
		AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
	}, []);

	useEffect(() => {
		const timer = setTimeout(() => setVisible(calls > 0), calls > 0 ? SHOW_AFTER_MS : 0);
		return () => clearTimeout(timer);
	}, [calls]);

	useEffect(() => {
		if (!visible || reduceMotion) return;
		const loop = Animated.loop(
			Animated.timing(travel, {
				toValue: 1,
				duration: 1100,
				useNativeDriver: true
			})
		);
		travel.setValue(0);
		loop.start();
		return () => loop.stop();
	}, [visible, reduceMotion, travel]);

	if (!visible) return null;

	const translateX = travel.interpolate({
		inputRange: [0, 1],
		outputRange: [-BAR_WIDTH, Dimensions.get('window').width]
	});

	return (
		<View
			pointerEvents="none"
			accessibilityRole="progressbar"
			accessibilityLabel="Loading"
			style={themeStyle.track}
		>
			<Animated.View
				style={[themeStyle.bar, reduceMotion ? themeStyle.still : { transform: [{ translateX }] }]}
			/>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		track: {
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			height: 3,
			backgroundColor: color.PrimarySoft,
			overflow: 'hidden',
			zIndex: 100
		},
		bar: { width: BAR_WIDTH, height: 3, backgroundColor: color.Primary },
		still: { width: '100%' }
	});
