import Touchable from '@/components/button/touchable';
import IconTile from '@/components/common/icon-tile';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type StatTileProp = {
	icon: Icon;
	value: number | string;
	label: string;
	/** Draws attention when something is waiting. */
	highlight?: boolean;
	onPress?: () => void;
};

export default function StatTile({
	icon,
	value,
	label,
	highlight,
	onPress
}: Readonly<StatTileProp>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<Touchable
			feedback="scale"
			accessibilityLabel={`${label}: ${value}`}
			onPress={onPress}
			disabled={!onPress}
			style={[themeStyle.tile, highlight && themeStyle.highlight]}
		>
			<View style={themeStyle.top}>
				<IconTile icon={icon} size={36} />
			</View>
			<Text style={themeStyle.value}>{value}</Text>
			<Text style={themeStyle.label} numberOfLines={1}>
				{label}
			</Text>
		</Touchable>
	);
}

const styles = (color: ThemeColors, _font: unknown, isDark: boolean) =>
	StyleSheet.create({
		tile: {
			flexGrow: 1,
			flexBasis: '47%',
			gap: 4,
			padding: 16,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			shadowColor: isDark ? '#000000' : '#102749',
			shadowOpacity: isDark ? 0.3 : 0.07,
			shadowRadius: 12,
			shadowOffset: { width: 0, height: 4 },
			elevation: 2
		},
		highlight: {
			backgroundColor: color.PrimarySoft,
			borderColor: color.Primary
		},
		top: { marginBottom: 6 },
		value: { ...Type.largeTitle, color: color.Text },
		label: { ...Type.footnote, color: color.TextSecondary }
	});
