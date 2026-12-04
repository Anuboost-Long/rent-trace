import { ListingSummary } from '@/@types/listing/type';
import {
	handleGetListings,
	handleLoadMoreListings,
	handleSetListingFilters
} from '@/api/services/listing/action';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import ListingCard from '@/components/app/listing-card';
import ListingFiltersSheet from '@/components/app/listing-filters-sheet';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import EmptyState from '@/components/common/empty-state';
import IconTile from '@/components/common/icon-tile';
import ExploreHeader, { exploreHeaderHeight } from '@/components/header/explore-header';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius, Space, TabBarGap, TabBarHeight } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useListingSearch from '@/hooks/useListingSearch';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { CaretRight, Key, MagnifyingGlass } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ExploreScreen() {
	const { top, bottom } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle((color) => styles(color, top));
	const { isTenant } = useSession();
	const { listing, text, setText, activeFilterCount, hasFilters, clearAll } = useListingSearch();
	const tenancy = useAtomValue(TenancyAtom);
	const current = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const [filtersOpen, setFiltersOpen] = useState(false);
	const listRef = useAnimatedRef<FlatList<ListingSummary>>();
	const scrollY = useScrollOffset(listRef);
	const firstLoad = listing.loading && listing.items.length === 0;

	const header = (
		<View style={themeStyle.header}>
			{isTenant && current ? (
				<Touchable
					feedback="row"
					onPress={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.tenancy_screen })}
					accessibilityLabel="Open your tenancy"
					style={themeStyle.tenancy}
				>
					<IconTile icon={Key} size={36} />
					<View style={themeStyle.tenancyText}>
						<Text style={themeStyle.tenancyTitle}>Your tenancy</Text>
						<Text
							style={themeStyle.tenancySub}
							numberOfLines={1}
						>{`${current.property.name ?? current.property.address_line_1}, ${current.unit.name}`}</Text>
					</View>
					<CaretRight size={16} color={theme.colors.TextTertiary} weight="bold" />
				</Touchable>
			) : null}
			{listing.error ? (
				<Banner
					title={listing.error}
					actionLabel="Try again"
					onAction={() => handleGetListings(1)}
				/>
			) : !firstLoad ? (
				<View style={themeStyle.results}>
					<Text accessibilityRole="header" style={themeStyle.resultsTitle}>
						Rentals
					</Text>
					<Text style={themeStyle.count} accessibilityLiveRegion="polite">
						{listing.count === 1 ? '1 available' : `${listing.count} available`}
					</Text>
				</View>
			) : null}
		</View>
	);

	return (
		<View style={themeStyle.screen}>
			<Animated.FlatList
				ref={listRef}
				data={firstLoad ? [] : listing.items}
				keyExtractor={(item) => String(item.id)}
				renderItem={({ item }) => <ListingCard listing={item} />}
				ListHeaderComponent={header}
				ListEmptyComponent={
					firstLoad ? (
						<View style={themeStyle.skeletons}>
							<SkeletonBlock height={300} radius={Radius.card} />
							<SkeletonBlock height={300} radius={Radius.card} />
						</View>
					) : listing.error ? (
						<></>
					) : (
						<EmptyState
							icon={MagnifyingGlass}
							title={hasFilters ? 'No rentals match' : 'No rentals are listed yet'}
							message={
								hasFilters
									? 'Try a nearby suburb or remove a filter.'
									: 'New rentals appear here when landlords publish them.'
							}
							actionLabel={hasFilters ? 'Clear filters' : undefined}
							onAction={hasFilters ? clearAll : undefined}
						/>
					)
				}
				ListFooterComponent={
					listing.loading_more ? (
						<ActivityIndicator color={theme.colors.Primary} style={themeStyle.more} />
					) : undefined
				}
				onEndReachedThreshold={0.6}
				onEndReached={handleLoadMoreListings}
				refreshControl={
					<RefreshControl
						refreshing={listing.loading && !firstLoad}
						onRefresh={() => handleGetListings(1)}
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
			<ExploreHeader
				scrollY={scrollY}
				searchText={text}
				onSearchChange={setText}
				filterCount={activeFilterCount}
				onFilterPress={() => setFiltersOpen(true)}
				selectedType={listing.filters.type}
				onTypeChange={(type) => handleSetListingFilters({ type })}
			/>
			{filtersOpen ? (
				<ListingFiltersSheet
					visible
					filters={listing.filters}
					onApply={handleSetListingFilters}
					onClose={() => setFiltersOpen(false)}
				/>
			) : null}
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
			paddingTop: exploreHeaderHeight(top) + Space.md,
			paddingBottom: 36,
			gap: 20
		},
		header: { gap: 20 },
		tenancy: {
			minHeight: 60,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			paddingVertical: 8,
			borderBottomWidth: StyleSheet.hairlineWidth,
			borderBottomColor: color.Border
		},
		tenancyText: { flex: 1, gap: 2 },
		tenancyTitle: { ...Type.bodyStrong, color: color.Text },
		tenancySub: { ...Type.footnote, color: color.TextSecondary },
		results: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
		resultsTitle: { ...Type.title, color: color.Text },
		count: { ...Type.callout, color: color.TextSecondary },
		skeletons: { gap: 16 },
		more: { paddingVertical: 16 }
	});
