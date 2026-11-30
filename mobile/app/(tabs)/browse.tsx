import {
	handleGetListings,
	handleLoadMoreListings,
	handleSetListingFilters
} from '@/api/services/listing/action';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import ListingCard from '@/components/app/listing-card';
import ListingFiltersSheet from '@/components/app/listing-filters-sheet';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import Chip from '@/components/common/chip';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import IconTile from '@/components/common/icon-tile';
import SearchInput from '@/components/input/search-input';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius } from '@/constants/dimension';
import { TypeChips } from '@/constants/resources/listing-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useListingSearch from '@/hooks/useListingSearch';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { CaretRight, Key, MagnifyingGlass, SlidersHorizontal } from 'phosphor-react-native';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';

export default function BrowseScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { isTenant } = useSession();
	const { listing, text, setText, activeFilterCount, hasFilters, clearAll } = useListingSearch();
	const tenancy = useAtomValue(TenancyAtom);
	const current = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const [filtersOpen, setFiltersOpen] = useState(false);
	const firstLoad = listing.loading && listing.items.length === 0;

	const header = (
		<View style={themeStyle.header}>
			{isTenant && current ? (
				<Card
					onPress={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.tenancy_screen })}
					accessibilityLabel="Open your tenancy"
				>
					<View style={themeStyle.tenancy}>
						<IconTile icon={Key} />
						<View style={themeStyle.tenancyText}>
							<Text style={themeStyle.tenancyTitle}>Your tenancy</Text>
							<Text
								style={themeStyle.tenancySub}
								numberOfLines={1}
							>{`${current.property.name ?? current.property.address_line_1}, ${current.unit.name}`}</Text>
						</View>
						<CaretRight size={16} color={theme.colors.TextTertiary} />
					</View>
				</Card>
			) : null}
			<SearchInput value={text} onChangeText={setText} placeholder="Suburb, postcode or name" />
			<FadingScroll>
				<Chip
					label={activeFilterCount > 0 ? `Filters · ${activeFilterCount}` : 'Filters'}
					icon={SlidersHorizontal}
					selected={activeFilterCount > 0}
					onPress={() => setFiltersOpen(true)}
				/>
				{TypeChips.map((chip) => (
					<Chip
						key={chip.value || 'all'}
						label={chip.label}
						selected={listing.filters.type === chip.value}
						onPress={() => handleSetListingFilters({ type: chip.value })}
					/>
				))}
			</FadingScroll>
			{listing.error ? (
				<Banner
					title={listing.error}
					actionLabel="Try again"
					onAction={() => handleGetListings(1)}
				/>
			) : !firstLoad ? (
				<Text style={themeStyle.count} accessibilityLiveRegion="polite">
					{listing.count === 1 ? '1 rental' : `${listing.count} rentals`}
				</Text>
			) : null}
		</View>
	);

	return (
		<View style={themeStyle.screen}>
			<FlatList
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
				contentContainerStyle={themeStyle.content}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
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

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: color.Background },
		content: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: 20,
			paddingTop: 12,
			paddingBottom: 32,
			gap: 16
		},
		header: { gap: 16 },
		login: {
			minHeight: 44,
			minWidth: 64,
			paddingHorizontal: 16,
			borderRadius: Radius.pill,
			backgroundColor: color.PrimarySoft,
			alignItems: 'center',
			justifyContent: 'center'
		},
		loginLabel: { ...Type.callout, fontWeight: '600', color: color.Primary },
		tenancy: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		tenancyText: { flex: 1, gap: 2 },
		tenancyTitle: { ...Type.bodyStrong, color: color.Text },
		tenancySub: { ...Type.footnote, color: color.TextSecondary },
		count: { ...Type.callout, color: color.TextSecondary },
		skeletons: { gap: 16 },
		more: { paddingVertical: 16 }
	});
