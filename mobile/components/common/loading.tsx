import { Radius } from '@/constants/dimension';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { createRef, Ref, useImperativeHandle, useState } from 'react';
import { ActivityIndicator, Modal, StyleSheet, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export type LoadingHandle = { show: () => void; hide: () => void };

export const loadingRef = createRef<LoadingHandle>();

export const Loading = {
	show: () => loadingRef.current?.show(),
	hide: () => loadingRef.current?.hide()
};

export default function LoadingModal({ ref }: Readonly<{ ref?: Ref<LoadingHandle> }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [visible, setVisible] = useState(false);

	useImperativeHandle(ref, () => ({
		show: () => setVisible(true),
		hide: () => setVisible(false)
	}));

	return (
		<Modal transparent visible={visible} animationType="fade" statusBarTranslucent>
			<View style={themeStyle.backdrop}>
				<View style={themeStyle.card}>
					<ActivityIndicator color={theme.colors.Primary} />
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
			justifyContent: 'center'
		},
		card: {
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			padding: ms(22)
		}
	});
