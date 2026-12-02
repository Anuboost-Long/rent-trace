import Touchable from '@/components/button/touchable';
import { Dimension, Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { X } from 'phosphor-react-native';
import { ReactNode, useEffect } from 'react';
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	View
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
	Easing,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { registerOpenSheet } from './open-sheets';

type BottomSheetProp = {
	visible: boolean;
	title: string;
	onClose: () => void;
	children: ReactNode;
	footer?: ReactNode;
};

const OPEN_DURATION = 280;
const CLOSE_DURATION = 220;
const CLOSE_DISTANCE = 112;
const CLOSE_VELOCITY = 900;

export default function BottomSheet({
	visible,
	title,
	onClose,
	children,
	footer
}: Readonly<BottomSheetProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const translateY = useSharedValue(Dimension.ScreenHeight);
	const dragStartY = useSharedValue(0);

	useEffect(() => (visible ? registerOpenSheet() : undefined), [visible]);

	const open = () => {
		translateY.value = withTiming(0, {
			duration: OPEN_DURATION,
			easing: Easing.out(Easing.cubic)
		});
	};

	const dismiss = () => {
		translateY.value = withTiming(
			Dimension.ScreenHeight,
			{ duration: CLOSE_DURATION, easing: Easing.in(Easing.cubic) },
			(finished) => {
				if (finished) scheduleOnRN(onClose);
			}
		);
	};

	const panGesture = Gesture.Pan()
		.activeOffsetY(8)
		.onBegin(() => {
			dragStartY.value = translateY.value;
		})
		.onUpdate((event) => {
			translateY.value = Math.max(0, dragStartY.value + event.translationY);
		})
		.onEnd((event) => {
			if (translateY.value > CLOSE_DISTANCE || event.velocityY > CLOSE_VELOCITY) {
				translateY.value = withTiming(
					Dimension.ScreenHeight,
					{ duration: CLOSE_DURATION, easing: Easing.in(Easing.cubic) },
					(finished) => {
						if (finished) scheduleOnRN(onClose);
					}
				);
				return;
			}

			translateY.value = withTiming(0, {
				duration: CLOSE_DURATION,
				easing: Easing.out(Easing.cubic)
			});
		});
	const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));

	return (
		<Modal
			transparent
			visible={visible}
			animationType="fade"
			onRequestClose={dismiss}
			onShow={open}
			statusBarTranslucent
		>
			<GestureHandlerRootView style={themeStyle.root}>
				<KeyboardAvoidingView
					style={themeStyle.root}
					behavior={Platform.OS === 'ios' ? 'padding' : undefined}
				>
					<Touchable
						accessibilityLabel="Close"
						feedback="fade"
						haptic={false}
						hitSlop={0}
						onPress={dismiss}
						style={themeStyle.scrim}
					>
						<View />
					</Touchable>
					<Animated.View style={[themeStyle.sheet, sheetStyle]} accessibilityViewIsModal>
						<SafeAreaView edges={['bottom']} style={themeStyle.safe}>
							<GestureDetector gesture={panGesture}>
								<View collapsable={false}>
									<View style={themeStyle.handle} />
									<View style={themeStyle.header}>
										<Text accessibilityRole="header" style={themeStyle.title}>
											{title}
										</Text>
										<Touchable
											accessibilityLabel="Close"
											onPress={dismiss}
											style={themeStyle.close}
										>
											<X size={22} color={theme.colors.TextSecondary} />
										</Touchable>
									</View>
								</View>
							</GestureDetector>
							<ScrollView
								style={themeStyle.scroll}
								contentContainerStyle={themeStyle.body}
								keyboardShouldPersistTaps="handled"
								showsVerticalScrollIndicator={false}
							>
								{children}
							</ScrollView>
							{footer ? <View style={themeStyle.footer}>{footer}</View> : null}
						</SafeAreaView>
					</Animated.View>
				</KeyboardAvoidingView>
			</GestureHandlerRootView>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		root: { flex: 1, justifyContent: 'flex-end' },
		scrim: { ...StyleSheet.absoluteFill, backgroundColor: color.Backdrop },
		sheet: {
			width: '100%',
			maxWidth: 560,
			maxHeight: '88%',
			alignSelf: 'center',
			backgroundColor: color.Background,
			borderTopLeftRadius: Radius.sheet,
			borderTopRightRadius: Radius.sheet,
			overflow: 'hidden'
		},
		safe: { flexShrink: 1 },
		scroll: { flexGrow: 0, flexShrink: 1 },
		handle: {
			alignSelf: 'center',
			width: 36,
			height: 4,
			borderRadius: 2,
			backgroundColor: color.Border,
			marginTop: 10
		},
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: 20,
			paddingTop: 10
		},
		title: { ...Type.title, color: color.Text },
		close: {
			width: 44,
			height: 44,
			alignItems: 'center',
			justifyContent: 'center',
			marginRight: -10
		},
		body: { padding: 20, gap: 20 },
		footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, gap: 4 }
	});
