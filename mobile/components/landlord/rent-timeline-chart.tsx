import { RentTimelineMonth } from '@/@types/landlord/type';
import Touchable from '@/components/button/touchable';
import Card from '@/components/common/card';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { describeMonth } from '@/utils/date-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const BAR_AREA = 96;

const money = (amount: number) => `$${Math.round(amount).toLocaleString('en-AU')}`;

/** The rent agreed for each month. Months that have not happened yet are drawn lighter. Tap a bar for its figures. */
export default function RentTimelineChart({ months }: Readonly<{ months: RentTimelineMonth[] }>) {
	const { themeStyle } = useThemeStyle(styles);
	const firstForecast = months.findIndex((entry) => entry.is_forecast);
	const nowIndex = firstForecast === -1 ? months.length - 1 : firstForecast - 1;
	const [picked, setPicked] = useState<number | null>(null);
	const shown = months[picked ?? Math.max(nowIndex, 0)];
	const highest = Math.max(1, ...months.map((entry) => Number(entry.rent)));

	if (months.length === 0 || months.every((entry) => Number(entry.rent) === 0)) {
		return (
			<Card>
				<Text style={themeStyle.note}>
					The rent you have agreed will be charted here once a tenancy has rent set.
				</Text>
			</Card>
		);
	}

	return (
		<Card>
			<Text style={themeStyle.eyebrow}>{describeMonth(shown.month).long.toUpperCase()}</Text>
			<Text style={themeStyle.figure}>{money(Number(shown.rent))}</Text>
			<Text style={themeStyle.note}>
				{`${shown.tenancies} ${shown.tenancies === 1 ? 'tenancy' : 'tenancies'}${shown.is_forecast ? ' · expected' : ''}`}
			</Text>
			<View style={themeStyle.bars} accessibilityLabel="Rent agreed each month">
				{months.map((entry, index) => {
					const selected = entry === shown;
					return (
						<Touchable
							key={entry.month}
							accessibilityLabel={`${describeMonth(entry.month).long}, ${money(Number(entry.rent))}`}
							selected={selected}
							feedback="fade"
							haptic={false}
							hitSlop={0}
							onPress={() => setPicked(index)}
							style={themeStyle.slot}
						>
							<View style={themeStyle.barArea}>
								<View
									style={[
										themeStyle.bar,
										{ height: Math.max(4, (Number(entry.rent) / highest) * BAR_AREA) },
										entry.is_forecast && themeStyle.forecast,
										Number(entry.rent) === 0 && themeStyle.none,
										selected && themeStyle.selected
									]}
								/>
							</View>
							<Text style={[themeStyle.month, selected && themeStyle.monthSelected]}>
								{describeMonth(entry.month).short.charAt(0)}
							</Text>
						</Touchable>
					);
				})}
			</View>
			<Text style={themeStyle.note}>
				Agreed rent, not money received. Lighter bars are months still to come.
			</Text>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		eyebrow: { ...Type.caption, color: color.TextTertiary, fontWeight: '700', letterSpacing: 1.1 },
		figure: { ...Type.largeTitle, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingTop: 8 },
		slot: { flex: 1, alignItems: 'center', gap: 4 },
		barArea: { height: BAR_AREA, width: '100%', justifyContent: 'flex-end' },
		bar: { width: '100%', borderRadius: 5, backgroundColor: color.Primary, opacity: 0.8 },
		forecast: { opacity: 0.35 },
		none: { backgroundColor: color.Border, opacity: 1 },
		selected: { opacity: 1 },
		month: { ...Type.caption, color: color.TextTertiary },
		monthSelected: { color: color.Text, fontWeight: '700' }
	});
