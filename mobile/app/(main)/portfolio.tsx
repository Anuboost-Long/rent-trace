import { PropertySummary, RentTimelineMonth } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import {
	handleGetLandlordOverview,
	handleGetLandlordProperties,
	handleGetLandlordTenancies,
	handleGetRentTimeline
} from '@/api/services/landlord/action';
import {
	LandlordOverviewAtom,
	LandlordPropertiesAtom,
	LandlordTenanciesAtom
} from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
import { handleGetNotifications } from '@/api/services/notification/action';
import { handleGetRecords } from '@/api/services/records/action';
import { RecordsAtom } from '@/api/services/records/jotai';
import store from '@/api/store';
import Touchable from '@/components/button/touchable';
import Card from '@/components/common/card';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import RecentUpdates from '@/components/home/recent-updates';
import PropertyPhoto from '@/components/landlord/property-photo';
import RentTimelineChart from '@/components/landlord/rent-timeline-chart';
import { Radius } from '@/constants/dimension';
import { TenancyStatusLabel } from '@/constants/resources/tenancy-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePropertyCover from '@/hooks/usePropertyCover';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { daysUntil, monthlyRent } from '@/utils/rent-helper';
import { TimeHelper } from '@/utils/time-helper';
import { weeklyCounts } from '@/utils/weekly-counts';
import { useFocusEffect } from 'expo-router';
import { useAtomValue } from 'jotai';
import { BuildingsIcon } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const ACTIVE = { status: 'ACTIVE' };
const STATUS_ORDER = ['ACTIVE', 'PENDING', 'DRAFT', 'ENDED', 'CANCELLED'] as const;
const ENDING_WITHIN_DAYS = 60;

const money = (amount: number) => `$${Math.round(amount).toLocaleString('en-AU')}`;

const loadReport = async (
	setReady: (byProperty: Record<number, number>) => void,
	setTimeline: (months: RentTimelineMonth[]) => void
) => {
	await Promise.all([
		handleGetRentTimeline().then(setTimeline),
		handleGetLandlordOverview(),
		handleGetRecords(null),
		handleGetNotifications(),
		handleGetLandlordProperties({}),
		handleGetLandlordTenancies(ACTIVE)
	]);
	while (hasMore(store.get(LandlordPropertiesAtom))) {
		await handleGetLandlordProperties({}, store.get(LandlordPropertiesAtom).page + 1);
	}
	while (hasMore(store.get(LandlordTenanciesAtom))) {
		await handleGetLandlordTenancies(ACTIVE, store.get(LandlordTenanciesAtom).page + 1);
	}
	const drafts = await ApiService({
		url: EndPoints.landlord_tenancies,
		params: { status: 'DRAFT' }
	});
	const ready: Record<number, number> = {};
	if (!isException(drafts)) {
		for (const draft of drafts.data.results as {
			tenant_count: number;
			property: { id: number };
		}[]) {
			if (draft.tenant_count > 0) ready[draft.property.id] = (ready[draft.property.id] ?? 0) + 1;
		}
	}
	setReady(ready);
};

type Figures = {
	occupied: number;
	income: number;
	tenants: number;
	repairs: number;
	ready: number;
};

function PropertyReportRow({
	property,
	figures
}: Readonly<{ property: PropertySummary; figures: Figures }>) {
	const { themeStyle } = useThemeStyle(styles);
	const cover = usePropertyCover(property.id);
	const name = property.property_name ?? property.address_line_1;
	const share = property.unit_count > 0 ? figures.occupied / property.unit_count : 0;
	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			accessibilityLabel={`Property ${name}`}
			onPress={() => NavigationHelper.push({ pathname: ScreenRoutes.Main.property(property.id) })}
			style={themeStyle.property}
		>
			<View style={themeStyle.thumb}>
				<PropertyPhoto propertyId={property.id} file={cover} label={name} shade={0} />
			</View>
			<View style={themeStyle.propertyText}>
				<Text style={themeStyle.propertyName} numberOfLines={1}>
					{name}
				</Text>
				<Text style={themeStyle.note} numberOfLines={1}>
					{`${figures.occupied} of ${property.unit_count} unit${property.unit_count === 1 ? '' : 's'} occupied · ${
						figures.income > 0 ? `${money(figures.income)} a month` : 'no rent yet'
					}`}
				</Text>
				<View style={themeStyle.track}>
					<View style={[themeStyle.fill, { width: `${Math.round(Math.min(1, share) * 100)}%` }]} />
				</View>
				<View style={themeStyle.pills}>
					<StatusPill
						label={`${figures.tenants} tenant${figures.tenants === 1 ? '' : 's'}`}
						tone="primary"
					/>
					{figures.ready > 0 ? <StatusPill label="Ready to start" tone="success" /> : null}
					{figures.repairs > 0 ? (
						<StatusPill
							label={`${figures.repairs} open repair${figures.repairs === 1 ? '' : 's'}`}
							tone="warning"
						/>
					) : null}
				</View>
			</View>
		</Touchable>
	);
}

export default function PortfolioScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const overview = useAtomValue(LandlordOverviewAtom);
	const properties = useAtomValue(LandlordPropertiesAtom);
	const tenancies = useAtomValue(LandlordTenanciesAtom);
	const records = useAtomValue(RecordsAtom);
	const [readyByProperty, setReadyByProperty] = useState<Record<number, number>>({});
	const [timeline, setTimeline] = useState<RentTimelineMonth[]>([]);
	const reload = () => loadReport(setReadyByProperty, setTimeline);

	useFocusEffect(
		useCallback(() => {
			void loadReport(setReadyByProperty, setTimeline);
		}, [])
	);

	const active = tenancies.items.filter((item) => item.status === 'ACTIVE');
	const figuresFor = (propertyId: number): Figures => {
		const mine = active.filter((item) => item.property.id === propertyId);
		return {
			occupied: new Set(mine.map((item) => item.unit.id)).size,
			income: mine.reduce(
				(total, item) => total + monthlyRent(item.rent_amount, item.rent_frequency),
				0
			),
			tenants: mine.reduce((total, item) => total + item.tenant_count, 0),
			repairs: records.maintenance.filter(
				(issue) => issue.status !== 'CLOSED' && issue.property.id === propertyId
			).length,
			ready: readyByProperty[propertyId] ?? 0
		};
	};

	const units = overview.data?.properties?.units ?? 0;
	const occupiedUnits = new Set(active.map((item) => item.unit.id)).size;
	const income = active.reduce(
		(total, item) => total + monthlyRent(item.rent_amount, item.rent_frequency),
		0
	);
	const byStatus = overview.data?.tenancies?.by_status ?? {};
	const statusTotal = STATUS_ORDER.reduce((sum, status) => sum + (byStatus[status] ?? 0), 0);
	const shades = [
		theme.colors.Success,
		theme.colors.Info,
		theme.colors.Warning,
		theme.colors.TextTertiary,
		theme.colors.Border
	];
	const ending = active
		.map((item) => ({ item, days: daysUntil(item.end_date) }))
		.filter(
			(entry): entry is { item: (typeof active)[number]; days: number } =>
				entry.days !== null && entry.days >= 0 && entry.days <= ENDING_WITHIN_DAYS
		)
		.sort((a, b) => a.days - b.days);
	const openRepairs = records.maintenance.filter((issue) => issue.status !== 'CLOSED');
	const repairWeeks = weeklyCounts(records.maintenance.map((issue) => issue.reported_at));
	const busiestWeek = Math.max(1, ...repairWeeks.map((week) => week.count));
	const repairKinds = Object.entries(
		openRepairs.reduce<Record<string, number>>((kinds, issue) => {
			const kind = issue.category?.name ?? 'Other';
			return { ...kinds, [kind]: (kinds[kind] ?? 0) + 1 };
		}, {})
	)
		.sort((a, b) => b[1] - a[1])
		.slice(0, 4);
	const loading = overview.loading || properties.loading || tenancies.loading;

	return (
		<Container edges={['bottom']} onRefresh={reload} refreshing={loading}>
			<Card>
				<Text style={themeStyle.eyebrow}>ESTIMATED RENT EACH MONTH</Text>
				<Text style={themeStyle.figure}>{money(income)}</Text>
				<View style={themeStyle.stats}>
					<View style={themeStyle.stat}>
						<Text style={themeStyle.statValue}>{overview.data?.properties?.properties ?? 0}</Text>
						<Text style={themeStyle.note}>Properties</Text>
					</View>
					<View style={themeStyle.stat}>
						<Text style={themeStyle.statValue}>{units}</Text>
						<Text style={themeStyle.note}>Units</Text>
					</View>
					<View style={themeStyle.stat}>
						<Text style={themeStyle.statValue}>{`${occupiedUnits} of ${units}`}</Text>
						<Text style={themeStyle.note}>Occupied</Text>
					</View>
				</View>
			</Card>

			<View style={themeStyle.section}>
				<SectionTitle title="Rent over time" />
				<RentTimelineChart months={timeline} />
			</View>

			<View style={themeStyle.section}>
				<SectionTitle title="Tenancies" />
				{statusTotal === 0 ? (
					<Text style={themeStyle.note}>No tenancies yet.</Text>
				) : (
					<Card>
						<View style={themeStyle.split}>
							{STATUS_ORDER.map((status, index) =>
								byStatus[status] ? (
									<View
										key={status}
										style={{ flex: byStatus[status], backgroundColor: shades[index] }}
									/>
								) : null
							)}
						</View>
						{STATUS_ORDER.map((status, index) => (
							<View key={status} style={themeStyle.legend}>
								<View style={[themeStyle.swatch, { backgroundColor: shades[index] }]} />
								<Text style={themeStyle.legendLabel}>{TenancyStatusLabel[status]}</Text>
								<Text style={themeStyle.legendCount}>{byStatus[status] ?? 0}</Text>
							</View>
						))}
					</Card>
				)}
			</View>

			<View style={themeStyle.section}>
				<SectionTitle title="Repairs" />
				<Card>
					<View style={themeStyle.repairHead}>
						<Text style={themeStyle.figureSmall}>{openRepairs.length}</Text>
						<Text style={themeStyle.note}>
							{openRepairs.length === 1 ? 'repair is open' : 'repairs are open'}
						</Text>
					</View>
					<View accessibilityLabel="Repairs reported each week" style={themeStyle.bars}>
						{repairWeeks.map((week) => (
							<View key={week.start} style={themeStyle.barSlot}>
								<View
									style={[
										themeStyle.bar,
										{ height: Math.max(4, (week.count / busiestWeek) * 56) },
										week.count === 0 && themeStyle.barEmpty
									]}
								/>
								<Text style={themeStyle.barLabel}>{week.count}</Text>
							</View>
						))}
					</View>
					<Text style={themeStyle.note}>Reported each week, the last 8 weeks</Text>
					{repairKinds.length > 0 ? (
						<View style={themeStyle.kinds}>
							{repairKinds.map(([kind, count]) => (
								<View key={kind} style={themeStyle.legend}>
									<Text style={themeStyle.legendLabel}>{kind}</Text>
									<Text style={themeStyle.legendCount}>{count}</Text>
								</View>
							))}
						</View>
					) : null}
				</Card>
			</View>

			<RecentUpdates />

			{ending.length > 0 ? (
				<View style={themeStyle.section}>
					<SectionTitle title={`Ending in ${ENDING_WITHIN_DAYS} days`} />
					<ListGroup>
						{ending.map(({ item, days }) => (
							<ListRow
								key={item.id}
								title={`${item.property.name ?? item.property.suburb}, ${item.unit.name}`}
								subtitle={`Ends ${TimeHelper.formatDate(item.end_date)}`}
								value={days === 0 ? 'Today' : `${days} day${days === 1 ? '' : 's'}`}
								onPress={() =>
									NavigationHelper.push({
										pathname: ScreenRoutes.Main.landlord_tenancy(item.id)
									})
								}
							/>
						))}
					</ListGroup>
				</View>
			) : null}

			<View style={themeStyle.section}>
				<SectionTitle title="By property" />
				{properties.items.length === 0 && !properties.loading ? (
					<EmptyState
						icon={BuildingsIcon}
						title="No properties yet"
						message="Add a property to see how it is doing here."
					/>
				) : null}
				{properties.items.map((property) => (
					<PropertyReportRow
						key={property.id}
						property={property}
						figures={figuresFor(property.id)}
					/>
				))}
			</View>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		eyebrow: { ...Type.caption, color: color.TextTertiary, fontWeight: '700', letterSpacing: 1.1 },
		figure: { ...Type.largeTitle, fontSize: 40, lineHeight: 46, color: color.Text },
		stats: {
			flexDirection: 'row',
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border,
			paddingTop: 14
		},
		stat: { flex: 1, gap: 2 },
		statValue: { ...Type.title, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		section: { gap: 12 },
		figureSmall: { ...Type.largeTitle, color: color.Text },
		repairHead: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
		bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 78 },
		barSlot: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
		bar: { width: '100%', borderRadius: 6, backgroundColor: color.Primary },
		barEmpty: { backgroundColor: color.Border },
		barLabel: { ...Type.caption, color: color.TextSecondary },
		kinds: {
			gap: 8,
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border,
			paddingTop: 12
		},
		split: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
		legend: { flexDirection: 'row', alignItems: 'center', gap: 10 },
		swatch: { width: 10, height: 10, borderRadius: 5 },
		legendLabel: { ...Type.callout, flex: 1, color: color.Text },
		legendCount: { ...Type.bodyStrong, color: color.Text },
		property: {
			flexDirection: 'row',
			gap: 12,
			padding: 12,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		thumb: { width: 72, height: 72, borderRadius: 16, overflow: 'hidden' },
		propertyText: { flex: 1, gap: 6 },
		propertyName: { ...Type.headline, color: color.Text },
		track: { height: 6, borderRadius: 3, overflow: 'hidden', backgroundColor: color.Border },
		fill: { height: 6, borderRadius: 3, backgroundColor: color.Primary },
		pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 }
	});
