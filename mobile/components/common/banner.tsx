import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CheckCircle, Info, WarningCircle, WarningOctagon } from 'phosphor-react-native';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

export type BannerTone = 'info' | 'success' | 'warning' | 'danger';

type BannerProp = {
	tone?: BannerTone;
	title: string;
	message?: string;
	actionLabel?: string;
	onAction?: () => void | Promise<unknown>;
};

const ICON = { info: Info, success: CheckCircle, warning: WarningCircle, danger: WarningOctagon };

export default function Banner({
	tone = 'danger',
	title,
	message,
	actionLabel,
	onAction
}: Readonly<BannerProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const Icon = ICON[tone];
	const color = {
		info: theme.colors.Info,
		success: theme.colors.Success,
		warning: theme.colors.Warning,
		danger: theme.colors.Danger
	}[tone];

	return (
		<View
			accessibilityRole={tone === 'danger' ? 'alert' : undefined}
			style={[themeStyle.box, themeStyle[tone]]}
		>
			<Icon size={22} color={color} weight="fill" />
			<View style={themeStyle.body}>
				<Text style={[themeStyle.title, { color }]}>{title}</Text>
				{message ? <Text style={[themeStyle.message, { color }]}>{message}</Text> : null}
				{actionLabel && onAction ? (
					<Touchable onPress={onAction} hitSlop={12} style={themeStyle.action}>
						{({ busy }) =>
							busy ? (
								<ActivityIndicator size="small" color={color} />
							) : (
								<Text style={[themeStyle.actionLabel, { color }]}>{actionLabel}</Text>
							)
						}
					</Touchable>
				) : null}
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		box: { flexDirection: 'row', gap: 12, borderRadius: Radius.control, padding: 14 },
		info: { backgroundColor: color.InfoSoft },
		success: { backgroundColor: color.SuccessSoft },
		warning: { backgroundColor: color.WarningSoft },
		danger: { backgroundColor: color.DangerSoft },
		body: { flex: 1, gap: 2 },
		title: { ...Type.callout, fontWeight: '600' },
		message: { ...Type.footnote },
		action: { alignSelf: 'flex-start', marginTop: 8, minHeight: 24, justifyContent: 'center' },
		actionLabel: { ...Type.callout, fontWeight: '600' }
	});
