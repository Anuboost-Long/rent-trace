import Touchable from '@/components/button/touchable';
import FieldError from '@/components/common/field-error';
import { Dimension, Radius, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import {
	ArmchairIcon,
	BedIcon,
	BuildingIcon,
	BuildingsIcon,
	DotsThreeCircleIcon,
	HouseIcon,
	HouseLineIcon,
	Icon
} from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

const GAP = 10;
const tileWidth = (columns: number) =>
	(Math.min(Dimension.ScreenWidth, Dimension.ContentMaxWidth) -
		Space.screen * 2 -
		GAP * (columns - 1)) /
	columns;

const GLYPHS: Record<string, Icon> = {
	WHOLE_PROPERTY: HouseIcon,
	HOUSE: HouseIcon,
	APARTMENT: BuildingsIcon,
	TOWNHOUSE: HouseLineIcon,
	UNIT: BuildingIcon,
	STUDIO: ArmchairIcon,
	ROOM: BedIcon,
	OTHER: DotsThreeCircleIcon
};

type TypeTilesProp = {
	label: string;
	options: { value: string; label: string }[];
	value: string;
	onChange: (value: string) => void;
	errorMessage?: string;
	/** How many tiles sit side by side. */
	columns?: number;
};

/** Picks one kind of property from a grid of icon tiles. */
export default function TypeTiles({
	label,
	options,
	value,
	onChange,
	errorMessage,
	columns = 4
}: Readonly<TypeTilesProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={themeStyle.field}>
			<Text style={themeStyle.label}>{label}</Text>
			<View accessibilityRole="radiogroup" style={themeStyle.grid}>
				{options.map((option) => {
					const Glyph = GLYPHS[option.value] ?? DotsThreeCircleIcon;
					const selected = option.value === value;
					return (
						<Touchable
							key={option.value}
							accessibilityRole="radio"
							accessibilityLabel={option.label}
							selected={selected}
							feedback="scale"
							hitSlop={0}
							onPress={() => onChange(option.value)}
							style={[
								themeStyle.tile,
								{ width: tileWidth(columns) },
								selected && themeStyle.selected
							]}
						>
							<Glyph
								size={26}
								color={selected ? theme.colors.Primary : theme.colors.TextSecondary}
								weight={selected ? 'fill' : 'regular'}
							/>
							<Text
								style={[themeStyle.name, selected && themeStyle.nameSelected]}
								numberOfLines={1}
							>
								{option.label}
							</Text>
						</Touchable>
					);
				})}
			</View>
			{errorMessage ? <FieldError message={errorMessage} /> : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		field: { gap: 8 },
		label: { ...Type.footnote, color: color.TextSecondary },
		grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
		tile: {
			minHeight: 78,
			alignItems: 'center',
			justifyContent: 'center',
			gap: 6,
			paddingHorizontal: 4,
			borderRadius: Radius.control + 2,
			backgroundColor: color.Surface,
			borderWidth: 1,
			borderColor: color.Border
		},
		selected: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		name: { ...Type.caption, color: color.TextSecondary },
		nameSelected: { color: color.Primary, fontWeight: '600' }
	});
