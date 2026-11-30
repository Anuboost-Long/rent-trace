import Touchable from '@/components/button/touchable';
import { Radius, paddedForIcon } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { ActivityIndicator, StyleSheet, Text } from 'react-native';

const CHIP_PADDING = 14;

type ChipProp = {
	label: string;
	selected?: boolean;
	onPress?: () => void | Promise<unknown>;
	icon?: Icon;
};

export default function Chip({
	label,
	selected = false,
	onPress,
	icon: Glyph
}: Readonly<ChipProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const color = selected ? theme.colors.Primary : theme.colors.TextSecondary;
	return (
		<Touchable
			selected={selected}
			accessibilityRole="button"
			accessibilityLabel={label}
			onPress={onPress}
			style={[
				themeStyle.chip,
				paddedForIcon(CHIP_PADDING, Boolean(Glyph)),
				selected && themeStyle.selected
			]}
		>
			{({ busy }) => (
				<>
					{busy ? (
						<ActivityIndicator size="small" color={color} />
					) : Glyph ? (
						<Glyph size={16} color={color} />
					) : null}
					<Text style={[themeStyle.label, { color }]}>{label}</Text>
				</>
			)}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		chip: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			minHeight: 40,
			borderRadius: Radius.pill,
			backgroundColor: color.Surface,
			borderWidth: 1,
			borderColor: color.Border
		},
		selected: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		label: { ...Type.callout, fontWeight: '500' }
	});
