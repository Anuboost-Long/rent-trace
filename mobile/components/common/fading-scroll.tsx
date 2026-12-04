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
	/** How far the row bleeds past its parent on each side; match the parent's padding. */
	inset?: number;
	/** The colour the row sits on, so the fade blends in. */
	fadeColor?: string;
};

const THRESHOLD = 4;

/**
 * A horizontal row that runs to the edges of its container and fades out where more is hidden: the
 * trailing edge while there is more to the right, the leading edge once it has been scrolled.
 */
export default function FadingScroll({
	children,
	gap = 8,
	edgeWidth = 36,
	inset = Space.screen,
	fadeColor
}: Readonly<FadingScrollProp>) {
	const { colors } = useTheme();
	const base = fadeColor ?? colors.Background;
	const [viewport, setViewport] = useState(0);
	const [content, setContent] = useState(0);
	const [offset, setOffset] = useState(0);

	const hiddenAtStart = offset > THRESHOLD;
	const hiddenAtEnd = content - viewport - offset > THRESHOLD;
	const clear = `${base}00`;

	return (
		<View
			style={{ marginHorizontal: -inset }}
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
				contentContainerStyle={{ gap, paddingHorizontal: inset }}
			>
				{children}
			</ScrollView>
			{hiddenAtStart ? (
				<LinearGradient
					pointerEvents="none"
					colors={[base, clear]}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.edge, styles.start, { width: edgeWidth }]}
				/>
			) : null}
			{hiddenAtEnd ? (
				<LinearGradient
					pointerEvents="none"
					colors={[clear, base]}
					start={{ x: 0, y: 0 }}
					end={{ x: 1, y: 0 }}
					style={[styles.edge, styles.end, { width: edgeWidth }]}
				/>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	edge: { position: 'absolute', top: 0, bottom: 0 },
	start: { left: 0 },
	end: { right: 0 }
});
