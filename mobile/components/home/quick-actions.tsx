import Touchable from '@/components/button/touchable';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon, IconWeight } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

export type QuickAction = {
	icon: Icon;
	label: string;
	onPress: () => void;
	weight?: IconWeight;
};

export default function QuickActions({ actions }: Readonly<{ actions: QuickAction[] }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row}>
			{actions.map(({ icon: Glyph, label, onPress, weight = 'duotone' }) => (
				<Touchable
					key={label}
					feedback="scale"
					hitSlop={0}
					accessibilityLabel={label}
					onPress={onPress}
					style={themeStyle.item}
				>
					<View style={themeStyle.circle}>
						<Glyph size={26} color={theme.colors.Primary} weight={weight} />
					</View>
					<Text style={themeStyle.label} numberOfLines={1}>
						{label}
					</Text>
				</Touchable>
			))}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
		item: { flex: 1, alignItems: 'center', gap: 8 },
		circle: {
			width: 60,
			height: 60,
			borderRadius: 30,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.PrimarySoft
		},
		label: { ...Type.caption, color: color.Text, textAlign: 'center' }
	});
