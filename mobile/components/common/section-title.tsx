import Touchable from '@/components/button/touchable';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type SectionTitleProp = {
	title: string;
	actionLabel?: string;
	onAction?: () => void | Promise<unknown>;
};

export default function SectionTitle({ title, actionLabel, onAction }: Readonly<SectionTitleProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row}>
			<Text accessibilityRole="header" style={themeStyle.title}>
				{title}
			</Text>
			{actionLabel && onAction ? (
				<Touchable hitSlop={12} onPress={onAction} style={themeStyle.action}>
					{({ busy }) =>
						busy ? (
							<ActivityIndicator size="small" color={theme.colors.Primary} />
						) : (
							<Text style={themeStyle.actionLabel}>{actionLabel}</Text>
						)
					}
				</Touchable>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			marginBottom: 10,
			minHeight: 28
		},
		title: { ...Type.headline, color: color.Text },
		action: { minWidth: 44, minHeight: 28, alignItems: 'flex-end', justifyContent: 'center' },
		actionLabel: { ...Type.callout, fontWeight: '600', color: color.Primary }
	});
