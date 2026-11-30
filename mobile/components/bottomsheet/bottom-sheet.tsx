import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { X } from 'phosphor-react-native';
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
import { SafeAreaView } from 'react-native-safe-area-context';

type BottomSheetProp = {
	visible: boolean;
	title: string;
	onClose: () => void;
	children: ReactNode;
	footer?: ReactNode;
};

export default function BottomSheet({
	visible,
	title,
	onClose,
	children,
	footer
}: Readonly<BottomSheetProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
			<KeyboardAvoidingView
				style={themeStyle.fill}
				behavior={Platform.OS === 'ios' ? 'padding' : undefined}
			>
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
				<SafeAreaView edges={['bottom']} style={themeStyle.sheet} accessibilityViewIsModal>
					<View style={themeStyle.handle} />
					<View style={themeStyle.header}>
						<Text accessibilityRole="header" style={themeStyle.title}>
							{title}
						</Text>
						<Touchable accessibilityLabel="Close" onPress={onClose} style={themeStyle.close}>
							<X size={22} color={theme.colors.TextSecondary} />
						</Touchable>
					</View>
					<ScrollView contentContainerStyle={themeStyle.body} keyboardShouldPersistTaps="handled">
						{children}
					</ScrollView>
					{footer ? <View style={themeStyle.footer}>{footer}</View> : null}
				</SafeAreaView>
			</KeyboardAvoidingView>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		fill: { flex: 1, justifyContent: 'flex-end' },
		scrim: { ...StyleSheet.absoluteFill, backgroundColor: color.Backdrop },
		sheet: {
			maxHeight: '88%',
			backgroundColor: color.Background,
			borderTopLeftRadius: Radius.sheet,
			borderTopRightRadius: Radius.sheet,
			width: '100%',
			maxWidth: 560,
			alignSelf: 'center'
		},
		handle: {
			alignSelf: 'center',
			width: 40,
			height: 5,
			borderRadius: 3,
			backgroundColor: color.Border,
			marginTop: 8
		},
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: 20,
			paddingTop: 12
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
