import Chip from '@/components/common/chip';
import FadingScroll from '@/components/common/fading-scroll';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

type ChipFieldProp<T extends string> = {
	label: string;
	options: { value: T; label: string }[];
	value: T | '';
	onChange: (value: T) => void;
	errorMessage?: string;
};

/** Picks one of a few options with a row of chips. */
export default function ChipField<T extends string>({
	label,
	options,
	value,
	onChange,
	errorMessage
}: Readonly<ChipFieldProp<T>>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.field}>
			<Text style={themeStyle.label}>{label}</Text>
			<FadingScroll>
				{options.map((option) => (
					<Chip
						key={option.value}
						label={option.label}
						selected={value === option.value}
						onPress={() => onChange(option.value)}
					/>
				))}
			</FadingScroll>
			{errorMessage ? <Text style={themeStyle.error}>{errorMessage}</Text> : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		field: { gap: 8 },
		label: { ...Type.footnote, color: color.TextSecondary },
		error: { ...Type.footnote, color: color.Danger }
	});
