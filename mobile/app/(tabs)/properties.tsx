import {
	handleGetLandlordOverview,
	handleGetLandlordProperties
} from '@/api/services/landlord/action';
import { LandlordOverviewAtom, LandlordPropertiesAtom } from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
import Banner from '@/components/common/banner';
import EmptyState from '@/components/common/empty-state';
import PropertiesHeader, { propertiesHeaderHeight } from '@/components/header/properties-header';
import PropertyCard from '@/components/landlord/property-card';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius, Space, TabBarGap, TabBarHeight } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useDebounced from '@/hooks/useDebounced';
import usePermission from '@/hooks/usePermission';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { BuildingsIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const plural = (count: number | undefined, one: string, many = `${one}s`) =>
	`${count ?? 0} ${count === 1 ? one : many}`;

export default function PropertiesScreen() {
	const { top, bottom } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle((color) => styles(color, top));
	const { isLandlord } = useSession();
	const { can } = usePermission();
	const overview = useAtomValue(LandlordOverviewAtom);
	const properties = useAtomValue(LandlordPropertiesAtom);
	const [text, setText] = useState('');
	const [status, setStatus] = useState('');
	const search = useDebounced(text);
	const listRef = useAnimatedRef<FlatList>();
	const scrollY = useScrollOffset(listRef);
	const query = { q: search || undefined, status: status || undefined };

	useEffect(() => {
		if (isLandlord) void handleGetLandlordOverview();
	}, [isLandlord]);

	useEffect(() => {
		if (!isLandlord) return;
		void handleGetLandlordProperties({
			q: search || undefined,
			status: status || undefined
		});
	}, [isLandlord, search, status]);

	const refresh = async () => {
		await Promise.all([handleGetLandlordOverview(), handleGetLandlordProperties(query)]);
	};
	const firstLoad = properties.loading && properties.items.length === 0;
	const filtered = Boolean(text || status);
	const data = overview.data;
	const summary = [
		plural(data?.properties?.properties, 'property', 'properties'),
		plural(data?.properties?.units, 'unit'),
		plural(data?.tenancies?.by_status.ACTIVE, 'current tenancy', 'current tenancies')
	].join(' · ');
	const addProperty = () =>
		NavigationHelper.push({ pathname: ScreenRoutes.Main.property_new_screen });

	const header = (
		<View style={themeStyle.header}>
			{overview.error ? (
				<Banner
					title={overview.error}
					actionLabel="Try again"
					onAction={handleGetLandlordOverview}
				/>
			) : null}
			{properties.error ? (
				<Banner title={properties.error} actionLabel="Try again" onAction={refresh} />
			) : !firstLoad ? (
				<View style={themeStyle.results}>
					<Text accessibilityRole="header" style={themeStyle.resultsTitle}>
						Properties
					</Text>
					<Text style={themeStyle.count} accessibilityLiveRegion="polite">
						{filtered ? `${properties.count} found` : `${properties.count} in total`}
					</Text>
				</View>
			) : null}
		</View>
	);

	return (
		<View style={themeStyle.screen}>
			<Animated.FlatList
				ref={listRef}
				data={firstLoad ? [] : properties.items}
				keyExtractor={(item) => String(item.id)}
				renderItem={({ item }) => (
					<PropertyCard
						property={item}
						onPress={() => NavigationHelper.push({ pathname: ScreenRoutes.Main.property(item.id) })}
					/>
				)}
				ListHeaderComponent={header}
				ListEmptyComponent={
					firstLoad ? (
						<SkeletonBlock height={120} radius={Radius.card} />
					) : properties.error ? (
						<></>
					) : (
						<EmptyState
							icon={BuildingsIcon}
							title={filtered ? 'No properties match' : 'No properties yet'}
							message={
								filtered
									? 'Try another search or filter.'
									: 'Add your first property to start listing rentals and inviting tenants.'
							}
							actionLabel={filtered || !can(Permission.PropertyCreate) ? undefined : 'New property'}
							onAction={filtered || !can(Permission.PropertyCreate) ? undefined : addProperty}
						/>
					)
				}
				ListFooterComponent={
					properties.loading_more ? (
						<ActivityIndicator color={theme.colors.Primary} style={themeStyle.more} />
					) : undefined
				}
				onEndReachedThreshold={0.6}
				onEndReached={() => {
					if (hasMore(properties) && !properties.loading_more) {
						void handleGetLandlordProperties(query, properties.page + 1);
					}
				}}
				refreshControl={
					<RefreshControl
						refreshing={(overview.loading || properties.loading) && !firstLoad}
						onRefresh={refresh}
						tintColor={theme.colors.Primary}
					/>
				}
				contentContainerStyle={[
					themeStyle.content,
					{ paddingBottom: TabBarHeight + TabBarGap + bottom + 24 }
				]}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
			/>
			<PropertiesHeader
				scrollY={scrollY}
				summary={summary}
				searchText={text}
				onSearchChange={setText}
				selectedStatus={status}
				onStatusChange={setStatus}
				onAdd={can(Permission.PropertyCreate) ? addProperty : undefined}
			/>
		</View>
	);
}

const styles = (color: ThemeColors, top: number) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: color.Background },
		content: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			paddingTop: propertiesHeaderHeight(top) + Space.md,
			gap: 14
		},
		header: { gap: 14 },
		results: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
		resultsTitle: { ...Type.title, color: color.Text },
		count: { ...Type.callout, color: color.TextSecondary },
		more: { paddingVertical: 16 }
	});
