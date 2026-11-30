import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

type Option<T extends string> = { value: T; label: string };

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
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View accessibilityRole="radiogroup" accessibilityLabel={label} style={themeStyle.track}>
			{options.map((option) => {
				const active = option.value === value;
				return (
					<Touchable
						key={option.value}
						accessibilityRole="radio"
						selected={active}
						onPress={() => onChange(option.value)}
						style={[themeStyle.option, active && themeStyle.active]}
					>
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
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: Radius.control - 4
		},
		active: { backgroundColor: color.Surface },
		label: { ...Type.callout, fontWeight: '500', color: color.TextSecondary },
		labelActive: { color: color.Text, fontWeight: '600' }
	});
