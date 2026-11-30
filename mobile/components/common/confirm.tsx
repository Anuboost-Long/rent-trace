import Button from '@/components/button/button';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon, SignOutIcon, WarningCircleIcon } from 'phosphor-react-native';
import { createRef, Ref, useImperativeHandle, useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

export type ConfirmOptions = {
	title: string;
	message?: string;
	confirmLabel: string;
	cancelLabel?: string;
	tone?: 'primary' | 'danger';
	icon?: 'signOut' | 'warning';
	onConfirm: () => void | Promise<unknown>;
};

export type ConfirmHandle = { show: (options: ConfirmOptions) => void };

export const ConfirmRef = createRef<ConfirmHandle>();

export const Confirm = {
	show: (options: ConfirmOptions) => ConfirmRef.current?.show(options)
};

const ICONS: Record<NonNullable<ConfirmOptions['icon']>, Icon> = {
	signOut: SignOutIcon,
	warning: WarningCircleIcon
};

export default function ConfirmModal({ ref }: Readonly<{ ref?: Ref<ConfirmHandle> }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [options, setOptions] = useState<ConfirmOptions | null>(null);
	const [visible, setVisible] = useState(false);

	useImperativeHandle(ref, () => ({
		show: (next) => {
			setOptions(next);
			setVisible(true);
		}
	}));

	const close = () => setVisible(false);
	const danger = options?.tone === 'danger';
	const Glyph = ICONS[options?.icon ?? 'warning'];

	return (
		<Modal
			transparent
			visible={visible}
			animationType="fade"
			statusBarTranslucent
			onRequestClose={close}
		>
			<Animated.View
				entering={FadeIn.duration(160)}
				style={themeStyle.backdrop}
				accessibilityViewIsModal
			>
				<Animated.View entering={ZoomIn.duration(200)} style={themeStyle.card}>
					<View style={[themeStyle.badge, danger && themeStyle.badgeDanger]}>
						<Glyph size={26} color={danger ? theme.colors.Danger : theme.colors.Primary} />
					</View>
					<Text accessibilityRole="header" style={themeStyle.title}>
						{options?.title}
					</Text>
					{options?.message ? <Text style={themeStyle.message}>{options.message}</Text> : null}
					<View style={themeStyle.actions}>
						<Button
							label={options?.confirmLabel ?? 'Confirm'}
							variant={danger ? 'danger' : 'primary'}
							onPress={async () => {
								await options?.onConfirm();
								close();
							}}
						/>
						<Button label={options?.cancelLabel ?? 'Cancel'} variant="quiet" onPress={close} />
					</View>
				</Animated.View>
			</Animated.View>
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
			maxWidth: 340,
			backgroundColor: color.Surface,
			borderRadius: Radius.sheet,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			padding: 24,
			alignItems: 'center',
			gap: 8
		},
		badge: {
			width: 56,
			height: 56,
			borderRadius: 28,
			backgroundColor: color.PrimarySoft,
			alignItems: 'center',
			justifyContent: 'center',
			marginBottom: 8
		},
		badgeDanger: { backgroundColor: color.DangerSoft },
		title: { ...Type.title, color: color.Text, textAlign: 'center' },
		message: {
			...Type.callout,
			color: color.TextSecondary,
			textAlign: 'center'
		},
		actions: { alignSelf: 'stretch', gap: 4, marginTop: 16 }
	});
