import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import {
	handleGetLandlordOverview,
	handleGetLandlordProperties,
	handleGetLandlordRequests,
	handleGetLandlordTenancies
} from '@/api/services/landlord/action';
import {
	LandlordOverviewAtom,
	LandlordRequestsAtom,
	LandlordTenanciesAtom
} from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
import { handleGetLandlordEvidence } from '@/api/services/landlord/review-action';
import { handleGetRecords } from '@/api/services/records/action';
import { RecordsAtom } from '@/api/services/records/jotai';
import store from '@/api/store';
import Container from '@/components/common/container';
import { Permission } from '@/constants/permissions';
import { formatMoney } from '@/constants/resources/tenancy-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { monthlyRent } from '@/utils/rent-helper';
import { useFocusEffect } from 'expo-router';
import { useAtomValue } from 'jotai';
import {
	CaretRightIcon,
	ChatCircleDotsIcon,
	EnvelopeOpenIcon,
	KeyIcon,
	ListChecksIcon,
	PlayCircleIcon,
	PlusIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AttentionList from './attention-list';
import HeroCard, { HeroInk, HeroProgress, HeroStat, HeroStats } from './hero-card';
import HomeGreeting from './home-greeting';
import PropertyStrip from './property-strip';
import QuickActions from './quick-actions';
import RecentUpdates from './recent-updates';

const ACTIVE = { status: 'ACTIVE' };

const loadEverything = async (
	setReportsToReview: (count: number) => void,
	setReadyToStart: (count: number) => void
) => {
	await Promise.all([
		handleGetLandlordOverview(),
		handleGetLandlordProperties({}),
		handleGetRecords(null),
		handleGetLandlordRequests({ status: 'PENDING' }),
		handleGetLandlordTenancies(ACTIVE)
	]);
	while (hasMore(store.get(LandlordTenanciesAtom))) {
		await handleGetLandlordTenancies(ACTIVE, store.get(LandlordTenanciesAtom).page + 1);
	}
	const unitIds = new Set(store.get(LandlordTenanciesAtom).items.map((item) => item.unit.id));
	const reports = await Promise.all(
		[...unitIds].map((unitId) => handleGetLandlordEvidence(unitId))
	);
	setReportsToReview(reports.flat().filter((report) => report.status === 'PENDING_REVIEW').length);
	const drafts = await ApiService({
		url: EndPoints.landlord_tenancies,
		params: { status: 'DRAFT' }
	});
	setReadyToStart(
		isException(drafts)
			? 0
			: (drafts.data.results as { tenant_count: number }[]).filter((item) => item.tenant_count > 0)
					.length
	);
};

const go = (pathname: string) => () => NavigationHelper.push({ pathname });
const goTab = (pathname: string) => () => NavigationHelper.navigate({ pathname });

export default function LandlordHome() {
	const { themeStyle } = useThemeStyle(styles);
	const { can } = usePermission();
	const overview = useAtomValue(LandlordOverviewAtom);
	const tenancies = useAtomValue(LandlordTenanciesAtom);
	const requests = useAtomValue(LandlordRequestsAtom);
	const records = useAtomValue(RecordsAtom);
	const [reportsToReview, setReportsToReview] = useState(0);
	const [readyToStart, setReadyToStart] = useState(0);
	const reload = () => loadEverything(setReportsToReview, setReadyToStart);

	useFocusEffect(
		useCallback(() => {
			void loadEverything(setReportsToReview, setReadyToStart);
		}, [])
	);

	const active = tenancies.items.filter((item) => item.status === 'ACTIVE');
	const propertyCount = overview.data?.properties?.properties ?? 0;
	const units = overview.data?.properties?.units ?? 0;
	const occupiedUnits = new Set(active.map((item) => item.unit.id)).size;
	const occupancy = units > 0 ? Math.min(1, occupiedUnits / units) : 0;
	const income = active.reduce(
		(total, item) => total + monthlyRent(item.rent_amount, item.rent_frequency),
		0
	);
	const openRepairs = records.maintenance.filter((issue) => issue.status !== 'CLOSED').length;

	return (
		<Container edges={['top']} underTabBar onRefresh={reload} refreshing={overview.loading}>
			<HomeGreeting />

			<HeroCard
				onPress={go(ScreenRoutes.Main.portfolio_screen)}
				accessibilityLabel="Open the portfolio report"
			>
				<Text style={themeStyle.eyebrow}>RENT EACH MONTH</Text>
				<View style={themeStyle.figureRow}>
					<Text style={themeStyle.figure}>{formatMoney(String(Math.round(income)))}</Text>
					<Text style={themeStyle.per}>estimated</Text>
				</View>
				<View style={themeStyle.occupancy}>
					<View style={themeStyle.occupancyLine}>
						<Text style={themeStyle.occupancyText}>
							{`${occupiedUnits} of ${units} ${units === 1 ? 'unit' : 'units'} occupied`}
						</Text>
						<Text style={themeStyle.occupancyText}>{`${Math.round(occupancy * 100)}%`}</Text>
					</View>
					<HeroProgress fraction={occupancy} />
				</View>
				<HeroStats>
					<HeroStat label="Properties" value={propertyCount} />
					<HeroStat label="Units" value={units} />
					<HeroStat label="Tenancies" value={active.length} />
				</HeroStats>
				<View style={themeStyle.reportLink}>
					<Text style={themeStyle.reportText}>Full portfolio report</Text>
					<CaretRightIcon size={16} color={HeroInk.primary} weight="bold" />
				</View>
			</HeroCard>

			<QuickActions
				actions={[
					...(can(Permission.PropertyCreate)
						? [
								{
									icon: PlusIcon,
									label: 'Property',
									weight: 'bold' as const,
									onPress: go(ScreenRoutes.Main.property_new_screen)
								}
							]
						: []),
					{ icon: KeyIcon, label: 'Tenancies', onPress: go(ScreenRoutes.Main.tenancies_screen) },
					{
						icon: WrenchIcon,
						label: 'Tradespeople',
						onPress: go(ScreenRoutes.Main.providers_screen)
					},
					{
						icon: ChatCircleDotsIcon,
						label: 'Requests',
						onPress: go(ScreenRoutes.Main.landlord_requests_screen)
					}
				]}
			/>

			<AttentionList
				items={[
					{
						icon: ListChecksIcon,
						title: 'Reports to review',
						subtitle: 'Tenants are waiting for your decision',
						count: reportsToReview,
						onPress: go(ScreenRoutes.Main.tenancies_screen)
					},
					{
						icon: PlayCircleIcon,
						title: 'Ready to start',
						subtitle: 'A tenant has joined. Start the tenancy.',
						count: readyToStart,
						onPress: go(ScreenRoutes.Main.tenancies_screen)
					},
					{
						icon: EnvelopeOpenIcon,
						title: 'Invitations waiting',
						subtitle: 'Tenants to approve or follow up',
						count: overview.data?.tenancies?.pending_invitations ?? 0,
						onPress: go(ScreenRoutes.Main.tenancies_screen)
					},
					{
						icon: ChatCircleDotsIcon,
						title: 'Contact requests',
						subtitle: 'People asking about your rentals',
						count: requests.count,
						onPress: go(ScreenRoutes.Main.landlord_requests_screen)
					},
					{
						icon: WrenchIcon,
						title: 'Open repairs',
						subtitle: 'Reported by your tenants',
						count: openRepairs,
						onPress: goTab(ScreenRoutes.Tab.records_screen)
					},
					{
						icon: KeyIcon,
						title: 'Ending in 60 days',
						subtitle: 'Tenancies coming to an end',
						count: overview.data?.tenancies?.ending_soon ?? 0,
						onPress: go(ScreenRoutes.Main.tenancies_screen)
					}
				]}
			/>

			<PropertyStrip />
			<RecentUpdates />
		</Container>
	);
}

const styles = (_color: ThemeColors) =>
	StyleSheet.create({
		eyebrow: { ...Type.caption, color: HeroInk.secondary, fontWeight: '700', letterSpacing: 1.2 },
		figureRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8, marginTop: -8 },
		figure: { ...Type.largeTitle, fontSize: 44, lineHeight: 50, color: HeroInk.primary },
		per: { ...Type.callout, color: HeroInk.secondary },
		occupancy: { gap: 8 },
		occupancyLine: { flexDirection: 'row', justifyContent: 'space-between' },
		occupancyText: { ...Type.footnote, color: HeroInk.secondary },
		reportLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
		reportText: { ...Type.callout, fontWeight: '600', color: HeroInk.primary }
	});
