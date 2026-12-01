import { handleGetRecords } from '@/api/services/records/action';
import { RecordsAtom } from '@/api/services/records/jotai';
import TenancyCard from '@/components/app/tenancy-card';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import { ScreenRoutes } from '@/constants/screen';
import useAppData from '@/hooks/useAppData';
import { NavigationHelper } from '@/utils/navigation-helper';
import { daysUntil } from '@/utils/rent-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import {
	ChatCircleDotsIcon,
	CompassIcon,
	EnvelopeOpenIcon,
	FileTextIcon,
	KeyIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import AttentionList from './attention-list';
import HomeGreeting from './home-greeting';
import RecentUpdates from './recent-updates';

export default function TenantHome() {
	const { tenancy, refresh, refreshing } = useAppData(true);
	const records = useAtomValue(RecordsAtom);
	const current = tenancy.list.filter((item) => item.is_current);
	const home = current.find((item) => item.id === tenancy.selected_id) ?? current[0];

	useEffect(() => {
		void handleGetRecords(home?.id ?? null);
	}, [home?.id]);

	const papersWaiting = records.papers.filter((paper) => {
		const latest = paper.versions.find((version) => version.id === paper.current_version_id);
		return latest?.confirmation === 'WAITING';
	}).length;
	const openRepairs = records.maintenance.filter((issue) => issue.status !== 'CLOSED').length;
	const daysLeft = daysUntil(home?.end_date ?? null);
	const open = (pathname: string) => () => NavigationHelper.push({ pathname });
	const openTab = (pathname: string) => () => NavigationHelper.navigate({ pathname });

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

	return (
		<Container edges={['top']} underTabBar onRefresh={refresh} refreshing={refreshing}>
			<HomeGreeting />

			{home ? (
				<View style={styles.stack}>
					<SectionTitle
						title="Your home"
						actionLabel={current.length > 1 ? `All ${current.length} homes` : undefined}
						onAction={openTab(ScreenRoutes.Tab.tenancy_screen)}
					/>
					<TenancyCard
						tenancy={home}
						onPress={() => NavigationHelper.push({ pathname: ScreenRoutes.Main.tenancy(home.id) })}
					/>
					<ListGroup>
						<ListRow
							icon={KeyIcon}
							title="Lease"
							subtitle={
								home.end_date ? `Ends ${TimeHelper.formatDate(home.end_date)}` : 'No end date'
							}
							value={
								daysLeft === null ? 'Ongoing' : daysLeft < 0 ? 'Ended' : `${daysLeft} days left`
							}
						/>
					</ListGroup>
				</View>
			) : null}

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
						onPress: () =>
							home
								? NavigationHelper.push({ pathname: ScreenRoutes.Main.tenancy(home.id) })
								: undefined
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

			<View style={styles.stack}>
				<SectionTitle title="Shortcuts" />
				<ListGroup>
					<ListRow
						icon={WrenchIcon}
						title="Repairs and papers"
						subtitle="Everything you have reported or uploaded"
						onPress={openTab(ScreenRoutes.Tab.records_screen)}
					/>
					<ListRow
						icon={ChatCircleDotsIcon}
						title="Your contact requests"
						subtitle="Rentals you asked about"
						onPress={open(ScreenRoutes.Main.requests_screen)}
					/>
					<ListRow
						icon={CompassIcon}
						title="Browse rentals"
						subtitle="See what is listed on RentTrace"
						onPress={openTab(ScreenRoutes.Tab.explore_screen)}
					/>
				</ListGroup>
			</View>
		</Container>
	);
}

const styles = StyleSheet.create({
	stack: { gap: 12 }
});
