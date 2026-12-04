import Button from '@/components/button/button';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { createRef, Ref, useImperativeHandle, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

export type AlertHandle = { show: (title: string, message?: string) => void };

export const AlertRef = createRef<AlertHandle>();

export const Alert = {
	show: (title: string, message?: string) => AlertRef.current?.show(title, message)
};

export default function AlertModal({ ref }: Readonly<{ ref?: Ref<AlertHandle> }>) {
	const { themeStyle } = useThemeStyle(styles);
	const [content, setContent] = useState<{ title: string; message?: string } | null>(null);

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
					<Text style={themeStyle.title}>{content?.title}</Text>
					{content?.message ? <Text style={themeStyle.message}>{content.message}</Text> : null}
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
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			padding: 20,
			gap: 8
		},
		title: { ...Type.headline, color: color.Text },
		message: { ...Type.callout, color: color.TextSecondary },
		button: { marginTop: 12 }
	});
