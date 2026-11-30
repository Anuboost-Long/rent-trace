import { handleSelectTenancy } from '@/api/services/tenancy/action';
import LoginGate from '@/components/app/login-gate';
import TenancyCard from '@/components/app/tenancy-card';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import StatusPill from '@/components/common/status-pill';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import useAppData from '@/hooks/useAppData';
import useSession from '@/hooks/useSession';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { Key, MagnifyingGlass } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

export default function TenancyScreen() {
	const { isAuthenticated, isTenant } = useSession();
	const { tenancy, refresh, refreshing } = useAppData(isTenant);
	const selected = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const detail = tenancy.detail?.id === selected?.id ? tenancy.detail : null;
	const firstLoad = tenancy.loading && tenancy.list.length === 0;

	if (!isAuthenticated) {
		return (
			<Container>
				<LoginGate
					title="Log in to see your tenancy"
					message="Your rent, papers, repairs and updates from your landlord are here once you log in."
					icon={Key}
				/>
			</Container>
		);
	}

	return (
		<Container onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			{tenancy.error ? (
				<Banner title={tenancy.error} actionLabel="Try again" onAction={refresh} />
			) : null}
			{firstLoad ? (
				<View style={styles.stack}>
					<SkeletonBlock height={230} radius={Radius.card} />
					<SkeletonBlock height={150} radius={Radius.card} />
				</View>
			) : null}
			{!firstLoad && !selected && !tenancy.error ? (
				<EmptyState
					icon={Key}
					title="No tenancy yet"
					message="When a landlord invites you, your tenancy shows up here after you accept."
					actionLabel="Browse rentals"
					onAction={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.browse_screen })}
				/>
			) : null}

			{tenancy.list.length > 1 ? (
				<FadingScroll>
					{tenancy.list.map((item) => (
						<Chip
							key={item.id}
							label={item.unit.name}
							selected={item.id === tenancy.selected_id}
							onPress={() => handleSelectTenancy(item.id)}
						/>
					))}
				</FadingScroll>
			) : null}

			{selected ? (
				<>
					<TenancyCard tenancy={selected} />
					<ListGroup title="Details">
						<ListRow title="Landlord" value={selected.landlord ?? 'Not set'} />
						<ListRow title="Reference" value={selected.reference_no} />
						<ListRow title="You joined" value={TimeHelper.formatDate(selected.joined_at)} />
					</ListGroup>

					{detail ? (
						<>
							<ListGroup title="People">
								{detail.housemates.map((person) => (
									<ListRow
										key={`${person.first_name} ${person.last_name}`}
										title={`${person.first_name} ${person.last_name}`}
										trailing={
											person.is_primary ? (
												<StatusPill label="Primary tenant" tone="primary" />
											) : undefined
										}
									/>
								))}
							</ListGroup>
							{detail.unit_conditions.length === 0 ? (
								<EmptyState
									icon={MagnifyingGlass}
									title="No condition notes shared yet"
									message="Your landlord chooses which condition notes you can see."
								/>
							) : (
								<ListGroup title="Condition of the unit">
									{detail.unit_conditions.map((note) => (
										<ListRow
											key={note.id}
											title={note.title}
											subtitle={[
												note.description,
												`Checked ${TimeHelper.formatDate(note.observed_at)}`
											]
												.filter(Boolean)
												.join('\n')}
										/>
									))}
								</ListGroup>
							)}
						</>
					) : (
						<SkeletonBlock height={120} radius={Radius.card} />
					)}
				</>
			) : null}
		</Container>
	);
}

const styles = StyleSheet.create({ stack: { gap: 16 } });
