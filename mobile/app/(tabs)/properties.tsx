import {
	handleGetLandlordOverview,
	handleGetLandlordProperties
} from '@/api/services/landlord/action';
import { LandlordOverviewAtom, LandlordPropertiesAtom } from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import SectionTitle from '@/components/common/section-title';
import SearchInput from '@/components/input/search-input';
import PropertyCard from '@/components/landlord/property-card';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { PropertyStatusLabel } from '@/constants/resources/landlord-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useDebounced from '@/hooks/useDebounced';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { BuildingsIcon, PlusIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const STATUS_FILTERS = [
	{ value: '', label: 'All' },
	...Object.entries(PropertyStatusLabel).map(([value, label]) => ({
		value,
		label
	}))
];

const plural = (count: number | undefined, one: string, many = `${one}s`) =>
	`${count ?? 0} ${count === 1 ? one : many}`;

export default function PropertiesScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { isLandlord } = useSession();
	const overview = useAtomValue(LandlordOverviewAtom);
	const properties = useAtomValue(LandlordPropertiesAtom);
	const [text, setText] = useState('');
	const [status, setStatus] = useState('');
	const search = useDebounced(text);

	useEffect(() => {
		if (!isLandlord) return;
		void handleGetLandlordOverview();
	}, [isLandlord]);

	useEffect(() => {
		if (!isLandlord) return;
		void handleGetLandlordProperties({
			q: search || undefined,
			status: status || undefined
		});
	}, [isLandlord, search, status]);

	const data = overview.data;
	const refresh = () =>
		Promise.all([
			handleGetLandlordOverview(),
			handleGetLandlordProperties({
				q: search || undefined,
				status: status || undefined
			})
		]);
	const go = (pathname: string) => () => NavigationHelper.push({ pathname });
	const firstLoad = properties.loading && properties.items.length === 0;
	const summary = [
		plural(data?.properties?.properties, 'property', 'properties'),
		plural(data?.properties?.units, 'unit'),
		plural(data?.tenancies?.by_status.ACTIVE, 'current tenancy', 'current tenancies')
	].join(' · ');

	return (
		<Container
			underTabBar
			onRefresh={refresh}
			refreshing={(overview.loading || properties.loading) && !firstLoad}
		>
			{overview.error ? (
				<Banner
					title={overview.error}
					actionLabel="Try again"
					onAction={handleGetLandlordOverview}
				/>
			) : null}

			<Text style={themeStyle.summary}>{summary}</Text>

			<View style={themeStyle.list}>
				<SectionTitle
					title="Properties"
					actionLabel="New property"
					onAction={go(ScreenRoutes.Main.property_new_screen)}
				/>
				<SearchInput value={text} onChangeText={setText} placeholder="Search address or name" />
				<FadingScroll>
					{STATUS_FILTERS.map((item) => (
						<Chip
							key={item.value || 'all'}
							label={item.label}
							selected={status === item.value}
							onPress={() => setStatus(item.value)}
						/>
					))}
				</FadingScroll>
				{properties.error ? (
					<Banner title={properties.error} actionLabel="Try again" onAction={refresh} />
				) : null}
				{firstLoad ? <SkeletonBlock height={120} radius={Radius.card} /> : null}
				{!firstLoad && properties.items.length === 0 && !properties.error ? (
					<EmptyState
						icon={BuildingsIcon}
						title={text || status ? 'No properties match' : 'No properties yet'}
						message={
							text || status
								? 'Try another search or filter.'
								: 'Add your first property to start listing rentals and inviting tenants.'
						}
						actionLabel={text || status ? undefined : 'New property'}
						onAction={text || status ? undefined : go(ScreenRoutes.Main.property_new_screen)}
					/>
				) : null}
				{properties.items.map((property) => (
					<PropertyCard
						key={property.id}
						property={property}
						onPress={() =>
							NavigationHelper.push({
								pathname: ScreenRoutes.Main.property(property.id)
							})
						}
					/>
				))}
				{hasMore(properties) ? (
					<Button
						label="Show more"
						variant="tonal"
						icon={PlusIcon}
						pending={properties.loading_more}
						onPress={() =>
							handleGetLandlordProperties(
								{ q: search || undefined, status: status || undefined },
								properties.page + 1
							)
						}
					/>
				) : null}
			</View>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		summary: { ...Type.callout, color: color.TextSecondary },
		list: { gap: 14 }
	});
