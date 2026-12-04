import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

export type SummaryTile = {
	label: string;
	value: number;
	tone?: 'warning' | 'success' | 'primary';
};

export default function RecordsSummary({ tiles }: Readonly<{ tiles: SummaryTile[] }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const tint = {
		warning: theme.colors.Warning,
		success: theme.colors.Success,
		primary: theme.colors.Primary
	};
	return (
		<View style={themeStyle.row}>
			{tiles.map((tile) => (
				<View key={tile.label} style={themeStyle.tile}>
					<Text
						style={[
							themeStyle.value,
							{ color: tile.value > 0 && tile.tone ? tint[tile.tone] : theme.colors.Text }
						]}
					>
						{tile.value}
					</Text>
					<Text style={themeStyle.label} numberOfLines={1}>
						{tile.label}
					</Text>
				</View>
			))}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: { flexDirection: 'row', gap: 10 },
		tile: {
			flex: 1,
			minWidth: 0,
			paddingVertical: 14,
			paddingHorizontal: 12,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			gap: 2
		},
		value: { ...Type.title },
		label: { ...Type.footnote, color: color.TextSecondary }
	});
