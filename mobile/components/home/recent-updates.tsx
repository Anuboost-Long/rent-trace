import { NotificationAtom } from '@/api/services/notification/jotai';
import Touchable from '@/components/button/touchable';
import SectionTitle from '@/components/common/section-title';
import { Radius } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { StyleSheet, Text, View } from 'react-native';

const shortDate = (iso: string) =>
	new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export default function RecentUpdates() {
	const { themeStyle } = useThemeStyle(styles);
	const { items } = useAtomValue(NotificationAtom);
	if (items.length === 0) return null;

	const openAll = () => NavigationHelper.push({ pathname: ScreenRoutes.Main.notifications_screen });

	return (
		<View style={themeStyle.stack}>
			<SectionTitle title="Recent updates" actionLabel="See all" onAction={openAll} />
			<View style={themeStyle.card}>
				{items.slice(0, 3).map((item, index) => (
					<Touchable
						key={item.id}
						feedback="row"
						hitSlop={0}
						accessibilityLabel={`${item.read_at === null ? 'Unread. ' : ''}${item.title}`}
						onPress={openAll}
						style={[themeStyle.row, index > 0 && themeStyle.divider]}
					>
						<View style={[themeStyle.dot, item.read_at !== null && themeStyle.dotRead]} />
						<View style={themeStyle.text}>
							<Text style={themeStyle.title} numberOfLines={1}>
								{item.title}
							</Text>
							<Text style={themeStyle.body} numberOfLines={1}>
								{item.body}
							</Text>
						</View>
						<Text style={themeStyle.date}>{shortDate(item.created_at)}</Text>
					</Touchable>
				))}
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 12 },
		card: {
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
		divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: color.Border },
		dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.Primary },
		dotRead: { backgroundColor: 'transparent' },
		text: { flex: 1, gap: 2 },
		title: { ...Type.bodyStrong, fontSize: 15, lineHeight: 20, color: color.Text },
		body: { ...Type.footnote, color: color.TextSecondary },
		date: { ...Type.caption, color: color.TextTertiary }
	});
