import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import {
	DateBounds,
	clampToBounds,
	isDayOutOfBounds,
	isMonthOutOfBounds,
	isYearOutOfBounds,
	monthGrid,
	parseIsoDate,
	shiftMonth,
	toIsoDate,
	yearPage
} from '@/utils/calendar-grid';
import { CaretDownIcon, CaretLeftIcon, CaretRightIcon, CaretUpIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type CalendarProp = {
	value: string | null;
	onSelect: (iso: string) => void;
	minDate?: string | null;
	maxDate?: string | null;
};

type Panel = 'days' | 'months' | 'years';

const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const YEARS_PER_PAGE = 12;
const NEXT_PANEL: Record<Panel, Panel> = { days: 'months', months: 'years', years: 'days' };

/** Picks a day: step month by month, or tap the title to jump by month and then by year. */
export default function Calendar({ value, onSelect, minDate, maxDate }: Readonly<CalendarProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const bounds: DateBounds = { min: minDate, max: maxDate };
	const todayIso = toIsoDate(new Date());
	const [panel, setPanel] = useState<Panel>('days');
	const [view, setView] = useState(() => {
		const from = parseIsoDate(value) ?? new Date();
		return clampToBounds(from.getFullYear(), from.getMonth(), bounds);
	});

	const years = yearPage(view.year, YEARS_PER_PAGE);
	const stepTo = (delta: number) =>
		panel === 'days'
			? shiftMonth(view.year, view.month, delta)
			: { year: view.year + delta * (panel === 'years' ? YEARS_PER_PAGE : 1), month: view.month };
	const cannotStep = (delta: number) => {
		const next = stepTo(delta);
		if (panel === 'days') return isMonthOutOfBounds(next.year, next.month, bounds);
		if (panel === 'months') return isYearOutOfBounds(next.year, bounds);
		return yearPage(next.year, YEARS_PER_PAGE).every((year) => isYearOutOfBounds(year, bounds));
	};
	const title =
		panel === 'days'
			? `${MONTHS[view.month]} ${view.year}`
			: panel === 'months'
				? String(view.year)
				: `${years[0]} – ${years[years.length - 1]}`;
	const Chevron = panel === 'days' ? CaretDownIcon : CaretUpIcon;

	const arrow = (delta: number, label: string, Glyph: typeof CaretLeftIcon) => (
		<Touchable
			accessibilityLabel={label}
			disabled={cannotStep(delta)}
			feedback="scale"
			hitSlop={4}
			onPress={() => setView(stepTo(delta))}
			style={[themeStyle.arrow, cannotStep(delta) && themeStyle.faded]}
		>
			<Glyph size={18} color={theme.colors.Text} weight="bold" />
		</Touchable>
	);

	return (
		<View style={themeStyle.root}>
			<View style={themeStyle.header}>
				{arrow(-1, 'Previous', CaretLeftIcon)}
				<Touchable
					accessibilityLabel={`${title}, change month or year`}
					feedback="fade"
					onPress={() => setPanel(NEXT_PANEL[panel])}
					style={[themeStyle.title, panel !== 'days' && themeStyle.titleOpen]}
				>
					<Text style={[themeStyle.titleText, panel !== 'days' && themeStyle.titleTextOpen]}>
						{title}
					</Text>
					<Chevron
						size={14}
						color={panel === 'days' ? theme.colors.TextSecondary : theme.colors.Primary}
						weight="bold"
					/>
				</Touchable>
				{arrow(1, 'Next', CaretRightIcon)}
			</View>

			{panel === 'days' ? (
				<View style={themeStyle.days}>
					<View style={themeStyle.week}>
						{WEEKDAYS.map((name) => (
							<Text key={name} style={themeStyle.weekday}>
								{name}
							</Text>
						))}
					</View>
					{monthGrid(view.year, view.month).map((week) => (
						<View key={week[0].iso} style={themeStyle.week}>
							{week.map((day) => {
								const selected = day.iso === value;
								const disabled = isDayOutOfBounds(day.iso, bounds);
								return (
									<Touchable
										key={day.iso}
										accessibilityLabel={day.iso}
										selected={selected}
										disabled={disabled}
										feedback="fade"
										haptic={false}
										hitSlop={0}
										onPress={() => onSelect(day.iso)}
										style={themeStyle.cell}
									>
										<View
											style={[
												themeStyle.dayCircle,
												day.iso === todayIso && themeStyle.today,
												selected && themeStyle.selected
											]}
										>
											<Text
												style={[
													themeStyle.dayText,
													!day.inMonth && themeStyle.outside,
													disabled && themeStyle.faded,
													selected && themeStyle.selectedText
												]}
											>
												{day.day}
											</Text>
										</View>
									</Touchable>
								);
							})}
						</View>
					))}
				</View>
			) : null}

			{panel === 'months' ? (
				<View style={themeStyle.grid}>
					{MONTHS.map((name, month) => {
						const selected = month === view.month;
						const disabled = isMonthOutOfBounds(view.year, month, bounds);
						return (
							<Touchable
								key={name}
								disabled={disabled}
								selected={selected}
								feedback="scale"
								hitSlop={0}
								onPress={() => {
									setView({ ...view, month });
									setPanel('days');
								}}
								style={[
									themeStyle.tile,
									selected && themeStyle.selected,
									disabled && themeStyle.faded
								]}
							>
								<Text style={[themeStyle.tileText, selected && themeStyle.selectedText]}>
									{name.slice(0, 3)}
								</Text>
							</Touchable>
						);
					})}
				</View>
			) : null}

			{panel === 'years' ? (
				<View style={themeStyle.grid}>
					{years.map((year) => {
						const selected = year === view.year;
						const disabled = isYearOutOfBounds(year, bounds);
						return (
							<Touchable
								key={year}
								disabled={disabled}
								selected={selected}
								feedback="scale"
								hitSlop={0}
								onPress={() => {
									setView({ ...view, year });
									setPanel('months');
								}}
								style={[
									themeStyle.tile,
									selected && themeStyle.selected,
									disabled && themeStyle.faded
								]}
							>
								<Text style={[themeStyle.tileText, selected && themeStyle.selectedText]}>
									{year}
								</Text>
							</Touchable>
						);
					})}
				</View>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		root: { gap: 12 },
		header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
		arrow: {
			width: 44,
			height: 44,
			borderRadius: 22,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.SurfaceMuted
		},
		title: {
			flex: 1,
			height: 44,
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 6,
			borderRadius: Radius.pill,
			borderWidth: 1,
			borderColor: 'transparent'
		},
		titleOpen: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		titleText: { ...Type.bodyStrong, color: color.Text },
		titleTextOpen: { color: color.Primary },
		days: { gap: 2 },
		week: { flexDirection: 'row' },
		weekday: {
			...Type.caption,
			flex: 1,
			textAlign: 'center',
			color: color.TextTertiary,
			paddingBottom: 6
		},
		cell: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
		dayCircle: {
			width: 40,
			height: 40,
			borderRadius: 20,
			alignItems: 'center',
			justifyContent: 'center',
			borderWidth: 1,
			borderColor: 'transparent'
		},
		today: { borderColor: color.Primary },
		selected: { backgroundColor: color.Primary, borderColor: color.Primary },
		dayText: { ...Type.callout, color: color.Text },
		outside: { opacity: 0.38 },
		selectedText: { color: color.OnPrimary, fontWeight: '700', opacity: 1 },
		faded: { opacity: 0.28 },
		grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
		tile: {
			width: '31.5%',
			height: 52,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: Radius.control,
			backgroundColor: color.SurfaceMuted
		},
		tileText: { ...Type.bodyStrong, color: color.Text }
	});
