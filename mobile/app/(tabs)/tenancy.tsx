import InvitationCard from '@/components/app/invitation-card';
import LoginGate from '@/components/app/login-gate';
import TenancyCard from '@/components/app/tenancy-card';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import useAppData from '@/hooks/useAppData';
import useSession from '@/hooks/useSession';
import { NavigationHelper } from '@/utils/navigation-helper';
import { ChatCircleDotsIcon, KeyIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

export default function TenancyScreen() {
	const { isAuthenticated, isTenant } = useSession();
	const { tenancy, refresh, refreshing } = useAppData(isTenant);
	const firstLoad = tenancy.loading && tenancy.list.length === 0;
	const currentTenancies = tenancy.list.filter((item) => item.is_current);
	const earlierTenancies = tenancy.list.filter((item) => !item.is_current);

	if (!isAuthenticated) {
		return (
			<Container underTabBar>
				<LoginGate
					title="Log in to see your tenancies"
					message="Your rent, papers, repairs and updates from your landlord are here once you log in."
					icon={KeyIcon}
				/>
			</Container>
		);
	}

	return (
		<Container underTabBar onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			{tenancy.error ? (
				<Banner title={tenancy.error} actionLabel="Try again" onAction={refresh} />
			) : null}
			{firstLoad ? (
				<View style={styles.stack}>
					<SkeletonBlock height={230} radius={Radius.card} />
					<SkeletonBlock height={230} radius={Radius.card} />
				</View>
			) : null}
			{tenancy.invitations.length > 0 ? (
				<View style={styles.stack}>
					<SectionTitle title="Invitations waiting for you" />
					{tenancy.invitations.map((invitation) => (
						<InvitationCard key={invitation.id} invitation={invitation} />
					))}
				</View>
			) : null}
			{!firstLoad &&
			tenancy.list.length === 0 &&
			tenancy.invitations.length === 0 &&
			!tenancy.error ? (
				<EmptyState
					icon={KeyIcon}
					title="No tenancy yet"
					message="When a landlord invites you, your tenancy shows up here after you accept."
					actionLabel="Browse rentals"
					onAction={() =>
						NavigationHelper.navigate({
							pathname: ScreenRoutes.Tab.explore_screen
						})
					}
				/>
			) : null}

			{currentTenancies.length > 0 ? (
				<View style={styles.stack}>
					<SectionTitle title={currentTenancies.length === 1 ? 'Current home' : 'Current homes'} />
					{currentTenancies.map((item) => (
						<TenancyCard
							key={item.id}
							tenancy={item}
							onPress={() =>
								NavigationHelper.push({
									pathname: ScreenRoutes.Main.tenancy(item.id)
								})
							}
						/>
					))}
				</View>
			) : null}
			{earlierTenancies.length > 0 ? (
				<View style={styles.stack}>
					<SectionTitle
						title={currentTenancies.length > 0 ? 'Earlier tenancies' : 'Your tenancy'}
					/>
					{earlierTenancies.map((item) => (
						<TenancyCard
							key={item.id}
							tenancy={item}
							onPress={() =>
								NavigationHelper.push({
									pathname: ScreenRoutes.Main.tenancy(item.id)
								})
							}
						/>
					))}
				</View>
			) : null}
			<ListGroup>
				<ListRow
					icon={ChatCircleDotsIcon}
					title="Your contact requests"
					subtitle="Rentals you asked about and what landlords said"
					onPress={() =>
						NavigationHelper.push({
							pathname: ScreenRoutes.Main.requests_screen
						})
					}
				/>
			</ListGroup>
		</Container>
	);
}

const styles = StyleSheet.create({ stack: { gap: 16 } });
