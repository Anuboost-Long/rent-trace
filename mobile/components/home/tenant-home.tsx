import { handleGetRecords } from '@/api/services/records/action';
import { RecordsAtom } from '@/api/services/records/jotai';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import { formatMoney, rentPeriod } from '@/constants/resources/tenancy-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useAppData, { refreshAppData } from '@/hooks/useAppData';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { daysUntil } from '@/utils/rent-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useFocusEffect } from 'expo-router';
import { useAtomValue } from 'jotai';
import {
	ClipboardTextIcon,
	CompassIcon,
	EnvelopeOpenIcon,
	FileTextIcon,
	KeyIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import AttentionList from './attention-list';
import HeroCard, { HeroInk, HeroProgress } from './hero-card';
import HomeGreeting from './home-greeting';
import QuickActions from './quick-actions';
import RecentUpdates from './recent-updates';

export default function TenantHome() {
	const { themeStyle } = useThemeStyle(styles);
	const { tenancy, refresh, refreshing } = useAppData(true);
	const records = useAtomValue(RecordsAtom);
	const current = tenancy.list.filter((item) => item.is_current);
	const home = current.find((item) => item.id === tenancy.selected_id) ?? current[0];

	useEffect(() => {
		void handleGetRecords(home?.id ?? null);
	}, [home?.id]);

	useFocusEffect(
		useCallback(() => {
			void refreshAppData(true);
		}, [])
	);

	const openTab = (pathname: string) => () => NavigationHelper.navigate({ pathname });
	const openHome = () =>
		home ? NavigationHelper.push({ pathname: ScreenRoutes.Main.tenancy(home.id) }) : undefined;

	if (!home && tenancy.loaded && tenancy.invitations.length === 0) {
		return (
			<Container edges={['top']} underTabBar onRefresh={refresh} refreshing={refreshing}>
				<HomeGreeting />
				<EmptyState
					icon={KeyIcon}
					title="No tenancy yet"
					message="When a landlord invites you, your home and its summary show up here. You can look for a rental in the meantime."
					actionLabel="Browse rentals"
					onAction={openTab(ScreenRoutes.Tab.explore_screen)}
				/>
			</Container>
		);
	}

	const papersWaiting = records.papers.filter((paper) => {
		const latest = paper.versions.find((version) => version.id === paper.current_version_id);
		return latest?.confirmation === 'WAITING';
	}).length;
	const openRepairs = records.maintenance.filter((issue) => issue.status !== 'CLOSED').length;
	const daysLeft = daysUntil(home?.end_date ?? null);
	const { current: month, total } = home
		? TimeHelper.monthsBetween(home.start_date, home.end_date)
		: { current: 0, total: null };
	const leaseLine = !home
		? ''
		: !home.end_date
			? `Ongoing lease since ${TimeHelper.formatDate(home.start_date)}`
			: daysLeft !== null && daysLeft < 0
				? `Ended ${TimeHelper.formatDate(home.end_date)}`
				: `Month ${Math.min(month, total ?? month)} of ${total} · ${daysLeft} days left`;

	return (
		<Container edges={['top']} underTabBar onRefresh={refresh} refreshing={refreshing}>
			<HomeGreeting />

			{home ? (
				<HeroCard
					onPress={openHome}
					accessibilityLabel={`Open your tenancy at ${home.property.name ?? home.property.address_line_1}`}
				>
					<Text style={themeStyle.eyebrow}>YOUR HOME</Text>
					<View style={themeStyle.place}>
						<Text style={themeStyle.name} numberOfLines={2}>
							{home.property.name ?? home.property.address_line_1}
						</Text>
						<Text style={themeStyle.address} numberOfLines={1}>
							{`${home.unit.name} · ${home.property.suburb} ${home.property.state} ${home.property.postcode}`}
						</Text>
					</View>
					<View style={themeStyle.money}>
						<View style={themeStyle.moneyBlock}>
							<Text style={themeStyle.moneyLabel}>RENT</Text>
							<View style={themeStyle.figureRow}>
								<Text style={themeStyle.figure}>{formatMoney(home.rent_amount)}</Text>
								{home.rent_amount ? (
									<Text style={themeStyle.per}>{`per ${rentPeriod(home.rent_frequency)}`}</Text>
								) : null}
							</View>
						</View>
						<View style={themeStyle.moneyBlock}>
							<Text style={themeStyle.moneyLabel}>BOND</Text>
							<Text style={themeStyle.bond}>{formatMoney(home.bond_amount)}</Text>
						</View>
					</View>
					<View style={themeStyle.lease}>
						{home.end_date ? (
							<HeroProgress fraction={TimeHelper.progress(home.start_date, home.end_date)} />
						) : null}
						<Text style={themeStyle.leaseText}>{leaseLine}</Text>
					</View>
					{current.length > 1 ? (
						<Text
							style={themeStyle.leaseText}
						>{`+ ${current.length - 1} more ${current.length === 2 ? 'home' : 'homes'} in Tenancy`}</Text>
					) : null}
				</HeroCard>
			) : null}

			<QuickActions
				actions={[
					{ icon: WrenchIcon, label: 'Report issue', onPress: openHome },
					{ icon: FileTextIcon, label: 'Papers', onPress: openHome },
					{
						icon: ClipboardTextIcon,
						label: 'Records',
						onPress: openTab(ScreenRoutes.Tab.records_screen)
					},
					{ icon: CompassIcon, label: 'Browse', onPress: openTab(ScreenRoutes.Tab.explore_screen) }
				]}
			/>

			<AttentionList
				items={[
					{
						icon: EnvelopeOpenIcon,
						title: 'Invitations waiting',
						subtitle: 'Join a tenancy you were invited to',
						count: tenancy.invitations.length,
						onPress: openTab(ScreenRoutes.Tab.tenancy_screen)
					},
					{
						icon: FileTextIcon,
						title: 'Papers need your answer',
						subtitle: 'Confirm or flag what your landlord sent',
						count: papersWaiting,
						onPress: openHome
					},
					{
						icon: WrenchIcon,
						title: 'Open repairs',
						subtitle: 'Reported and not yet closed',
						count: openRepairs,
						onPress: openTab(ScreenRoutes.Tab.records_screen)
					}
				]}
			/>

			<RecentUpdates />
		</Container>
	);
}

const styles = (_color: ThemeColors) =>
	StyleSheet.create({
		eyebrow: { ...Type.caption, color: HeroInk.secondary, fontWeight: '700', letterSpacing: 1.2 },
		place: { gap: 4, marginTop: -6 },
		name: { ...Type.largeTitle, color: HeroInk.primary },
		address: { ...Type.callout, color: HeroInk.secondary },
		money: {
			flexDirection: 'row',
			justifyContent: 'space-between',
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: HeroInk.divider,
			paddingTop: 14
		},
		moneyBlock: { gap: 2 },
		moneyLabel: { ...Type.caption, color: HeroInk.secondary, letterSpacing: 1 },
		figureRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
		figure: { ...Type.title, fontSize: 26, lineHeight: 32, color: HeroInk.primary },
		per: { ...Type.footnote, color: HeroInk.secondary },
		bond: { ...Type.title, fontSize: 26, lineHeight: 32, color: HeroInk.primary },
		lease: { gap: 8 },
		leaseText: { ...Type.footnote, color: HeroInk.secondary }
	});
