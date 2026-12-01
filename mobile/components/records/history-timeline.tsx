import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

export type TimelineEntry = { key: string; title: string; detail: string; when: string };

/** Newest first, joined by a line down the dots. */
export default function HistoryTimeline({ entries }: Readonly<{ entries: TimelineEntry[] }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View>
			{entries.map((entry, index) => (
				<View key={entry.key} style={themeStyle.row}>
					<View style={themeStyle.rail}>
						<View style={[themeStyle.dot, index === 0 && themeStyle.dotNow]} />
						{index < entries.length - 1 ? <View style={themeStyle.line} /> : null}
					</View>
					<View style={themeStyle.body}>
						<View style={themeStyle.head}>
							<Text style={themeStyle.title} numberOfLines={2}>
								{entry.title}
							</Text>
							<Text style={themeStyle.when}>{entry.when}</Text>
						</View>
						<Text style={themeStyle.detail}>{entry.detail}</Text>
					</View>
				</View>
			))}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: { flexDirection: 'row', gap: 14 },
		rail: { alignItems: 'center', width: 12 },
		dot: { width: 10, height: 10, borderRadius: 5, marginTop: 6, backgroundColor: color.Border },
		dotNow: { backgroundColor: color.Primary },
		line: { flex: 1, width: 2, backgroundColor: color.Border, marginVertical: 4 },
		body: { flex: 1, minWidth: 0, paddingBottom: 18, gap: 2 },
		head: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
		title: { ...Type.headline, flex: 1, color: color.Text },
		when: { ...Type.footnote, color: color.TextTertiary, flexShrink: 0 },
		detail: { ...Type.callout, color: color.TextSecondary }
	});
