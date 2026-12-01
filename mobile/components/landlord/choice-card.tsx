import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CheckCircleIcon } from 'phosphor-react-native';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ChoiceCardProp = {
	title: string;
	subtitle?: string;
	leading?: ReactNode;
	trailing?: ReactNode;
	selected: boolean;
	onPress: () => void;
};

/** One option in a pick-one list, drawn as a card that fills with the accent when chosen. */
export default function ChoiceCard({
	title,
	subtitle,
	leading,
	trailing,
	selected,
	onPress
}: Readonly<ChoiceCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<Touchable
			accessibilityRole="radio"
			accessibilityLabel={title}
			selected={selected}
			feedback="scale"
			hitSlop={0}
			onPress={onPress}
			style={[themeStyle.card, selected && themeStyle.selected]}
		>
			{leading}
			<View style={themeStyle.text}>
				<Text style={themeStyle.title} numberOfLines={1}>
					{title}
				</Text>
				{subtitle ? (
					<Text style={themeStyle.subtitle} numberOfLines={2}>
						{subtitle}
					</Text>
				) : null}
			</View>
			{trailing}
			{selected ? <CheckCircleIcon size={24} color={theme.colors.Primary} weight="fill" /> : null}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			padding: 12,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: 1,
			borderColor: color.Border
		},
		selected: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		text: { flex: 1, gap: 2 },
		title: { ...Type.bodyStrong, color: color.Text },
		subtitle: { ...Type.footnote, color: color.TextSecondary }
	});
