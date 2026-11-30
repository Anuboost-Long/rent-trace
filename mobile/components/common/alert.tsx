import { MinTouch, Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { createRef, Ref, useImperativeHandle, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export type AlertHandle = {
	show: (title: string, message?: string) => void;
};

export const AlertRef = createRef<AlertHandle>();

export const Alert = {
	show: (title: string, message?: string) => AlertRef.current?.show(title, message)
};

export default function AlertModal({ ref }: Readonly<{ ref?: Ref<AlertHandle> }>) {
	const { themeStyle } = useThemeStyle(styles);
	const [content, setContent] = useState<{ title: string; message?: string } | null>(null);

	useImperativeHandle(ref, () => ({
		show: (title, message) => setContent({ title, message })
	}));

	return (
		<Modal
			transparent
			visible={content !== null}
			animationType="fade"
			onRequestClose={() => setContent(null)}
		>
			<View style={themeStyle.backdrop} accessibilityViewIsModal>
				<View style={themeStyle.card}>
					<Text style={themeStyle.title}>{content?.title}</Text>
					{content?.message ? <Text style={themeStyle.message}>{content.message}</Text> : null}
					<Pressable
						accessibilityRole="button"
						onPress={() => setContent(null)}
						style={({ pressed }) => [themeStyle.button, pressed && themeStyle.pressed]}
					>
						<Text style={themeStyle.buttonText}>OK</Text>
					</Pressable>
				</View>
			</View>
		</Modal>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		backdrop: {
			flex: 1,
			backgroundColor: color.Backdrop,
			alignItems: 'center',
			justifyContent: 'center',
			padding: ms(24)
		},
		card: {
			width: '100%',
			maxWidth: ms(360),
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: 1,
			borderColor: color.Border,
			padding: ms(20),
			gap: ms(8)
		},
		title: { ...font.semibold, color: color.Text, fontSize: ms(17) },
		message: { ...font.regular, color: color.TextSecondary, fontSize: ms(14), lineHeight: ms(20) },
		button: {
			marginTop: ms(12),
			minHeight: MinTouch,
			borderRadius: Radius.control,
			backgroundColor: color.Primary,
			alignItems: 'center',
			justifyContent: 'center'
		},
		pressed: { opacity: 0.85 },
		buttonText: { ...font.semibold, color: color.OnPrimary, fontSize: ms(15) }
	});
