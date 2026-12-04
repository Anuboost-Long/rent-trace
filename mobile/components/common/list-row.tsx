import Touchable from '@/components/button/touchable';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CaretRight, Icon } from 'phosphor-react-native';
import { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import IconTile from './icon-tile';

type ListRowProp = {
	title: string;
	subtitle?: string;
	value?: string;
	icon?: Icon;
	/** Replaces the icon tile, for a thumbnail or avatar. */
	leading?: ReactNode;
	unread?: boolean;
	trailing?: ReactNode;
	onPress?: () => void | Promise<unknown>;
	titleLines?: number;
};

export default function ListRow({
	title,
	subtitle,
	value,
	icon,
	leading,
	unread,
	trailing,
	onPress,
	titleLines
}: Readonly<ListRowProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);

	const content = (busy: boolean) => (
		<>
			{leading ?? (icon ? <IconTile icon={icon} /> : null)}
			<View style={themeStyle.text}>
				<Text
					style={[themeStyle.title, unread && themeStyle.titleUnread]}
					numberOfLines={titleLines}
				>
					{title}
				</Text>
				{subtitle ? <Text style={themeStyle.subtitle}>{subtitle}</Text> : null}
			</View>
			{value ? <Text style={themeStyle.value}>{value}</Text> : null}
			{trailing}
			{busy ? <ActivityIndicator size="small" color={theme.colors.Primary} /> : null}
			{!busy && unread ? <View style={themeStyle.unread} /> : null}
			{!busy && onPress && !unread ? (
				<CaretRight size={16} color={theme.colors.TextTertiary} />
			) : null}
		</>
	);

	if (!onPress) return <View style={themeStyle.row}>{content(false)}</View>;

	return (
		<Touchable
			feedback="row"
			hitSlop={0}
			onPress={onPress}
			accessibilityLabel={`${unread ? 'Unread. ' : ''}${title}`}
			style={themeStyle.row}
		>
			{({ busy }) => content(busy)}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			paddingHorizontal: 16,
			paddingVertical: 14,
			minHeight: 56
		},
		text: { flex: 1, gap: 2 },
		title: { ...Type.body, color: color.Text },
		titleUnread: { fontWeight: '600' },
		subtitle: { ...Type.footnote, color: color.TextSecondary },
		value: { ...Type.callout, color: color.TextSecondary },
		unread: {
			width: 10,
			height: 10,
			borderRadius: 5,
			backgroundColor: color.Primary
		}
	});
