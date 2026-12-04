import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type Option<T extends string> = { value: T; label: string; icon?: Icon };

type SegmentedControlProp<T extends string> = {
	options: Option<T>[];
	value: T;
	onChange: (value: T) => void;
	label: string;
};

export default function SegmentedControl<T extends string>({
	options,
	value,
	onChange,
	label
}: Readonly<SegmentedControlProp<T>>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View accessibilityRole="radiogroup" accessibilityLabel={label} style={themeStyle.track}>
			{options.map((option) => {
				const active = option.value === value;
				const Glyph = option.icon;
				return (
					<Touchable
						key={option.value}
						accessibilityRole="radio"
						selected={active}
						onPress={() => onChange(option.value)}
						style={[themeStyle.option, active && themeStyle.active]}
					>
						{Glyph ? (
							<Glyph size={16} color={active ? theme.colors.Text : theme.colors.TextSecondary} />
						) : null}
						<Text style={[themeStyle.label, active && themeStyle.labelActive]}>{option.label}</Text>
					</Touchable>
				);
			})}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		track: {
			flexDirection: 'row',
			backgroundColor: color.SurfaceMuted,
			borderRadius: Radius.control,
			padding: 4
		},
		option: {
			flex: 1,
			minHeight: 44,
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 6,
			borderRadius: Radius.control - 4
		},
		active: { backgroundColor: color.Surface },
		label: { ...Type.callout, fontWeight: '500', color: color.TextSecondary },
		labelActive: { color: color.Text, fontWeight: '600' }
	});
