import { Space } from '@/constants/dimension';
import useTheme from '@/core/theme/theme-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useState } from 'react';
import {
	LayoutChangeEvent,
	NativeScrollEvent,
	NativeSyntheticEvent,
	ScrollView,
	StyleSheet,
	View
} from 'react-native';

type FadingScrollProp = {
	children: ReactNode;
	gap?: number;
	edgeWidth?: number;
};

const THRESHOLD = 4;

/**
 * A horizontal row that runs to the edges of the screen and fades out where more is hidden: the
 * trailing edge while there is more to the right, the leading edge once it has been scrolled.
 */
export default function FadingScroll({
	children,
	gap = 8,
	edgeWidth = 36
}: Readonly<FadingScrollProp>) {
	const { colors } = useTheme();
	const [viewport, setViewport] = useState(0);
	const [content, setContent] = useState(0);
	const [offset, setOffset] = useState(0);

	const hiddenAtStart = offset > THRESHOLD;
	const hiddenAtEnd = content - viewport - offset > THRESHOLD;
	const clear = `${colors.Background}00`;

	return (
		<View
			style={styles.wrap}
			onLayout={(event: LayoutChangeEvent) => setViewport(event.nativeEvent.layout.width)}
		>
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				scrollEventThrottle={16}
				onContentSizeChange={(width) => setContent(width)}
				onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) =>
					setOffset(event.nativeEvent.contentOffset.x)
				}
				contentContainerStyle={{ gap, paddingHorizontal: Space.screen }}
			>
				{children}
			</ScrollView>
			{hiddenAtStart ? (
				<LinearGradient
					pointerEvents="none"
					colors={[colors.Background, clear]}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.edge, styles.start, { width: edgeWidth }]}
				/>
			) : null}
			{hiddenAtEnd ? (
				<LinearGradient
					pointerEvents="none"
					colors={[clear, colors.Background]}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.edge, styles.end, { width: edgeWidth }]}
				/>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	wrap: { marginHorizontal: -Space.screen },
	edge: { position: 'absolute', top: 0, bottom: 0 },
	start: { left: 0 },
	end: { right: 0 }
});
