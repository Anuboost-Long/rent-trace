import {
	handleGetLandlordOverview,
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
import Card from '@/components/common/card';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import { formatMoney } from '@/constants/resources/tenancy-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { monthlyRent } from '@/utils/rent-helper';
import { useAtomValue } from 'jotai';
import {
	BuildingsIcon,
	ChatCircleDotsIcon,
	CompassIcon,
	EnvelopeOpenIcon,
	KeyIcon,
	ListChecksIcon,
	PlusIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AttentionList from './attention-list';
import HomeGreeting from './home-greeting';
import RecentUpdates from './recent-updates';

const ACTIVE = { status: 'ACTIVE' };

const loadEverything = async (setReportsToReview: (count: number) => void) => {
	await Promise.all([
		handleGetLandlordOverview(),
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
};

const go = (pathname: string) => () => NavigationHelper.push({ pathname });

export default function LandlordHome() {
	const { themeStyle } = useThemeStyle(styles);
	const overview = useAtomValue(LandlordOverviewAtom);
	const tenancies = useAtomValue(LandlordTenanciesAtom);
	const requests = useAtomValue(LandlordRequestsAtom);
	const records = useAtomValue(RecordsAtom);
	const [reportsToReview, setReportsToReview] = useState(0);

	useEffect(() => {
		void loadEverything(setReportsToReview);
	}, []);

	const active = tenancies.items.filter((item) => item.status === 'ACTIVE');
	const units = overview.data?.properties?.units ?? 0;
	const occupiedUnits = new Set(active.map((item) => item.unit.id)).size;
	const occupancy = units > 0 ? Math.min(1, occupiedUnits / units) : 0;
	const income = active.reduce(
		(total, item) => total + monthlyRent(item.rent_amount, item.rent_frequency),
		0
	);
	const openRepairs = records.maintenance.filter((issue) => issue.status !== 'CLOSED').length;
	const pendingInvitations = overview.data?.tenancies?.pending_invitations ?? 0;
	const endingSoon = overview.data?.tenancies?.ending_soon ?? 0;

	return (
		<Container
			edges={['top']}
			underTabBar
			onRefresh={() => loadEverything(setReportsToReview)}
			refreshing={overview.loading}
		>
			<HomeGreeting />

			<Card>
				<Text style={themeStyle.eyebrow}>ESTIMATED RENT EACH MONTH</Text>
				<Text style={themeStyle.figure}>{formatMoney(String(Math.round(income)))}</Text>
				<Text style={themeStyle.caption}>
					{`From ${active.length} current ${active.length === 1 ? 'tenancy' : 'tenancies'}`}
				</Text>
				<View style={themeStyle.track}>
					<View style={[themeStyle.fill, { width: `${Math.round(occupancy * 100)}%` }]} />
				</View>
				<Text style={themeStyle.caption}>
					{`${occupiedUnits} of ${units} ${units === 1 ? 'unit' : 'units'} occupied`}
				</Text>
			</Card>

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
						icon: EnvelopeOpenIcon,
						title: 'Invitations waiting',
						subtitle: 'Tenants to approve or follow up',
						count: pendingInvitations,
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
						onPress: () => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.records_screen })
					},
					{
						icon: KeyIcon,
						title: 'Ending in 60 days',
						subtitle: 'Tenancies coming to an end',
						count: endingSoon,
						onPress: go(ScreenRoutes.Main.tenancies_screen)
					}
				]}
			/>

			<RecentUpdates />

			<View style={themeStyle.stack}>
				<SectionTitle title="Shortcuts" />
				<ListGroup>
					<ListRow
						icon={PlusIcon}
						title="New property"
						subtitle="Add a place and list it for rent"
						onPress={go(ScreenRoutes.Main.property_new_screen)}
					/>
					<ListRow
						icon={KeyIcon}
						title="New tenancy"
						subtitle="Set the terms and invite a tenant"
						onPress={go(ScreenRoutes.Main.tenancy_new_screen)}
					/>
					<ListRow
						icon={BuildingsIcon}
						title="Tenancies"
						subtitle="Invitations, terms and lifecycle"
						onPress={go(ScreenRoutes.Main.tenancies_screen)}
					/>
					<ListRow
						icon={WrenchIcon}
						title="Tradespeople"
						subtitle="Contacts you use for repairs"
						onPress={go(ScreenRoutes.Main.providers_screen)}
					/>
					<ListRow
						icon={CompassIcon}
						title="Browse rentals"
						subtitle="See what is listed on RentTrace"
						onPress={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.explore_screen })}
					/>
				</ListGroup>
			</View>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		eyebrow: { ...Type.caption, color: color.TextTertiary, fontWeight: '700', letterSpacing: 1.1 },
		figure: { ...Type.largeTitle, fontSize: 40, lineHeight: 46, color: color.Text },
		caption: { ...Type.footnote, color: color.TextSecondary },
		track: {
			height: 8,
			borderRadius: 4,
			overflow: 'hidden',
			marginTop: 12,
			backgroundColor: color.Border
		},
		fill: { height: 8, borderRadius: 4, backgroundColor: color.Primary },
		stack: { gap: 12 }
	});
