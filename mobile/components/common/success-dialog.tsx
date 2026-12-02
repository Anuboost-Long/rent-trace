import Button from '@/components/button/button';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CheckCircleIcon } from 'phosphor-react-native';
import { createRef, Ref, useImperativeHandle, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

export type SuccessHandle = { show: (title: string, message: string) => void };

export const SuccessRef = createRef<SuccessHandle>();

export const Success = {
	show: (title: string, message: string) => SuccessRef.current?.show(title, message)
};

/** The popup that tells a person an action worked, in a full sentence. */
export default function SuccessDialog({ ref }: Readonly<{ ref?: Ref<SuccessHandle> }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [content, setContent] = useState<{ title: string; message: string } | null>(null);

	useImperativeHandle(ref, () => ({ show: (title, message) => setContent({ title, message }) }));

	return (
		<Modal
			transparent
			visible={content !== null}
			animationType="fade"
			onRequestClose={() => setContent(null)}
		>
			<View style={themeStyle.backdrop} accessibilityViewIsModal>
				<View style={themeStyle.card}>
					<View style={themeStyle.badge}>
						<CheckCircleIcon size={40} color={theme.colors.Success} weight="fill" />
					</View>
					<Text accessibilityRole="header" style={themeStyle.title}>
						{content?.title}
					</Text>
					<Text style={themeStyle.message}>{content?.message}</Text>
					<Button label="OK" onPress={() => setContent(null)} buttonStyle={themeStyle.button} />
				</View>
			</View>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		backdrop: {
			flex: 1,
			backgroundColor: color.Backdrop,
			alignItems: 'center',
			justifyContent: 'center',
			padding: 24
		},
		card: {
			width: '100%',
			maxWidth: 360,
			alignItems: 'center',
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			paddingVertical: 24,
			paddingHorizontal: 20,
			gap: 8
		},
		badge: {
			width: 72,
			height: 72,
			borderRadius: 36,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.SuccessSoft,
			marginBottom: 4
		},
		title: { ...Type.title, color: color.Text, textAlign: 'center' },
		message: { ...Type.callout, color: color.TextSecondary, textAlign: 'center' },
		button: { marginTop: 12, alignSelf: 'stretch' }
	});
