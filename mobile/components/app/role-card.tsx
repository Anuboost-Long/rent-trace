import Touchable from '@/components/button/touchable';
import IconTile from '@/components/common/icon-tile';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Check, Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type RoleCardProp = {
	title: string;
	description: string;
	icon: Icon;
	selected: boolean;
	onPress: () => void;
};

export default function RoleCard({
	title,
	description,
	icon,
	selected,
	onPress
}: Readonly<RoleCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			accessibilityRole="radio"
			selected={selected}
			onPress={onPress}
			style={[themeStyle.card, selected && themeStyle.selected]}
		>
			<IconTile icon={icon} size={48} />
			<View style={themeStyle.text}>
				<Text style={themeStyle.title}>{title}</Text>
				<Text style={themeStyle.description}>{description}</Text>
			</View>
			<View style={[themeStyle.radio, selected && themeStyle.radioOn]}>
				{selected ? <Check size={14} weight="bold" color={theme.colors.OnPrimary} /> : null}
			</View>
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 14,
			padding: 16,
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: 1.5,
			borderColor: color.Border
		},
		selected: {
			borderColor: color.Primary,
			backgroundColor: color.PrimarySoft
		},
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		description: { ...Type.callout, color: color.TextSecondary },
		radio: {
			width: 24,
			height: 24,
			borderRadius: 12,
			borderWidth: 2,
			borderColor: color.Border,
			alignItems: 'center',
			justifyContent: 'center'
		},
		radioOn: { backgroundColor: color.Primary, borderColor: color.Primary }
	});
