import { handleGetLandlordTenancies } from '@/api/services/landlord/action';
import { LandlordTenanciesAtom } from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import SectionTitle from '@/components/common/section-title';
import SearchInput from '@/components/input/search-input';
import TenancyRowCard from '@/components/landlord/tenancy-row-card';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import { TenancyStatusFilters } from '@/constants/resources/landlord-resource';
import { ScreenRoutes } from '@/constants/screen';
import useDebounced from '@/hooks/useDebounced';
import usePermission from '@/hooks/usePermission';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { KeyIcon, PlusIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';

export default function TenanciesScreen() {
	const list = useAtomValue(LandlordTenanciesAtom);
	const { can } = usePermission();
	const mayCreate = can(Permission.TenancyCreate);
	const [text, setText] = useState('');
	const [status, setStatus] = useState('');
	const search = useDebounced(text);
	const query = { q: search || undefined, status: status || undefined };

	useEffect(() => {
		void handleGetLandlordTenancies({
			q: search || undefined,
			status: status || undefined
		});
	}, [search, status]);

	const firstLoad = list.loading && list.items.length === 0;
	const filtered = Boolean(text || status);
	const create = () => NavigationHelper.push({ pathname: ScreenRoutes.Main.tenancy_new_screen });

	return (
		<Container
			edges={['bottom']}
			onRefresh={() => handleGetLandlordTenancies(query)}
			refreshing={list.loading && !firstLoad}
		>
			<SectionTitle
				title={`${list.count} tenanc${list.count === 1 ? 'y' : 'ies'}`}
				actionLabel={mayCreate ? 'New tenancy' : undefined}
				onAction={mayCreate ? create : undefined}
			/>
			<SearchInput
				value={text}
				onChangeText={setText}
				placeholder="Search reference, property or unit"
			/>
			<FadingScroll>
				{TenancyStatusFilters.map((item) => (
					<Chip
						key={item.value || 'all'}
						label={item.label}
						selected={status === item.value}
						onPress={() => setStatus(item.value)}
					/>
				))}
			</FadingScroll>
			{list.error ? (
				<Banner
					title={list.error}
					actionLabel="Try again"
					onAction={() => handleGetLandlordTenancies(query)}
				/>
			) : null}
			{firstLoad ? <SkeletonBlock height={130} radius={Radius.card} /> : null}
			{!firstLoad && list.items.length === 0 && !list.error ? (
				<EmptyState
					icon={KeyIcon}
					title={filtered ? 'No tenancies match' : 'No tenancies yet'}
					message={
						filtered
							? 'Try another search or filter.'
							: 'Start a tenancy to invite tenants and track the rent.'
					}
					actionLabel={filtered || !mayCreate ? undefined : 'New tenancy'}
					onAction={filtered || !mayCreate ? undefined : create}
				/>
			) : null}
			{list.items.map((tenancy) => (
				<TenancyRowCard
					key={tenancy.id}
					tenancy={tenancy}
					onPress={() =>
						NavigationHelper.push({
							pathname: ScreenRoutes.Main.landlord_tenancy(tenancy.id)
						})
					}
				/>
			))}
			{hasMore(list) ? (
				<Button
					label="Show more"
					variant="tonal"
					icon={PlusIcon}
					pending={list.loading_more}
					onPress={() => handleGetLandlordTenancies(query, list.page + 1)}
				/>
			) : null}
		</Container>
	);
}
