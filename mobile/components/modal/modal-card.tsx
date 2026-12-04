import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { XIcon } from 'phosphor-react-native';
import { ReactNode } from 'react';
import {
	KeyboardAvoidingView,
	Modal,
	Platform,
	ScrollView,
	StyleSheet,
	Text,
	View
} from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

type ModalCardProp = {
	title: string;
	onClose: () => void;
	children: ReactNode;
	footer?: ReactNode;
	visible?: boolean;
};

/**
 * A card in the middle of the screen over a dimmed backdrop, for a short task such as picking a date or
 * writing a reason. Takes the same props as `BottomSheet`, which stays for long forms.
 */
export default function ModalCard({
	title,
	onClose,
	children,
	footer,
	visible = true
}: Readonly<ModalCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<Modal
			transparent
			visible={visible}
			animationType="fade"
			statusBarTranslucent
			onRequestClose={onClose}
		>
			<KeyboardAvoidingView
				style={themeStyle.root}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
			>
				<Animated.View entering={FadeIn.duration(160)} style={themeStyle.fill}>
					<Touchable
						accessibilityLabel="Close"
						feedback="fade"
						haptic={false}
						hitSlop={0}
						onPress={onClose}
						style={themeStyle.scrim}
					>
						<View />
					</Touchable>
					<Animated.View
						entering={ZoomIn.duration(200)}
						accessibilityViewIsModal
						style={themeStyle.card}
					>
						<View style={themeStyle.header}>
							<Text accessibilityRole="header" style={themeStyle.title} numberOfLines={2}>
								{title}
							</Text>
							<Touchable accessibilityLabel="Close" onPress={onClose} style={themeStyle.close}>
								<XIcon size={22} color={theme.colors.TextSecondary} />
							</Touchable>
						</View>
						<ScrollView
							style={themeStyle.scroll}
							contentContainerStyle={themeStyle.body}
							keyboardShouldPersistTaps="handled"
							showsVerticalScrollIndicator={false}
						>
							{children}
						</ScrollView>
						{footer ? <View style={themeStyle.footer}>{footer}</View> : null}
					</Animated.View>
				</Animated.View>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		root: { flex: 1 },
		fill: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
		scrim: { ...StyleSheet.absoluteFill, backgroundColor: color.Backdrop },
		card: {
			width: '100%',
			maxWidth: 440,
			maxHeight: '88%',
			backgroundColor: color.Surface,
			borderRadius: Radius.sheet,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: 8,
			paddingLeft: 20,
			paddingRight: 10,
			paddingTop: 12
		},
		title: { ...Type.title, flex: 1, color: color.Text },
		close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
		scroll: { flexGrow: 0, flexShrink: 1 },
		body: { padding: 20, paddingTop: 8, gap: 16 },
		footer: { paddingHorizontal: 20, paddingBottom: 20, paddingTop: 4, gap: 8 }
	});
