import Chip from '@/components/common/chip';
import FadingScroll from '@/components/common/fading-scroll';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

type MultiChipFieldProp = {
	label: string;
	options: { value: string; label: string }[];
	values: string[];
	onChange: (values: string[]) => void;
	helperText?: string;
};

/** Picks any number of options with a row of chips. */
export default function MultiChipField({
	label,
	options,
	values,
	onChange,
	helperText
}: Readonly<MultiChipFieldProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const toggle = (value: string) =>
		onChange(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
	return (
		<View style={themeStyle.field}>
			<Text style={themeStyle.label}>{label}</Text>
			<FadingScroll>
				{options.map((option) => (
					<Chip
						key={option.value}
						label={option.label}
						selected={values.includes(option.value)}
						onPress={() => toggle(option.value)}
					/>
				))}
			</FadingScroll>
			{helperText ? <Text style={themeStyle.helper}>{helperText}</Text> : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		field: { gap: 8 },
		label: { ...Type.footnote, color: color.TextSecondary },
		helper: { ...Type.footnote, color: color.TextTertiary }
	});
