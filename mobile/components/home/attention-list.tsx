import Touchable from '@/components/button/touchable';
import SectionTitle from '@/components/common/section-title';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CaretRightIcon, CheckCircleIcon, Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

export type AttentionItem = {
	icon: Icon;
	title: string;
	subtitle: string;
	count: number;
	onPress: () => void;
};

export default function AttentionList({ items }: Readonly<{ items: AttentionItem[] }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const waiting = items.filter((item) => item.count > 0);

	return (
		<View style={themeStyle.stack}>
			<SectionTitle title="Needs your attention" />
			{waiting.length === 0 ? (
				<View style={themeStyle.clear}>
					<CheckCircleIcon size={28} color={theme.colors.Success} weight="fill" />
					<View style={themeStyle.text}>
						<Text style={themeStyle.clearTitle}>You’re all caught up</Text>
						<Text style={themeStyle.note}>Nothing is waiting on you.</Text>
					</View>
				</View>
			) : (
				waiting.map(({ icon: Glyph, ...item }) => (
					<Touchable
						key={item.title}
						feedback="scale"
						hitSlop={0}
						accessibilityLabel={`${item.title}: ${item.count}`}
						onPress={item.onPress}
						style={themeStyle.card}
					>
						<View style={themeStyle.tile}>
							<Glyph size={22} color={theme.colors.Warning} weight="duotone" />
						</View>
						<View style={themeStyle.text}>
							<Text style={themeStyle.title}>{item.title}</Text>
							<Text style={themeStyle.note}>{item.subtitle}</Text>
						</View>
						<View style={themeStyle.badge}>
							<Text style={themeStyle.badgeText}>{item.count}</Text>
						</View>
						<CaretRightIcon size={16} color={theme.colors.TextTertiary} />
					</Touchable>
				))
			)}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 10 },
		card: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			padding: 14,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		tile: {
			width: 44,
			height: 44,
			borderRadius: 16,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.WarningSoft
		},
		text: { flex: 1, gap: 2 },
		title: { ...Type.bodyStrong, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		badge: {
			minWidth: 28,
			height: 28,
			paddingHorizontal: 8,
			borderRadius: 14,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.WarningSoft
		},
		badgeText: { ...Type.bodyStrong, fontSize: 14, color: color.Warning },
		clear: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			padding: 16,
			borderRadius: Radius.card,
			backgroundColor: color.SuccessSoft
		},
		clearTitle: { ...Type.bodyStrong, color: color.Success }
	});
