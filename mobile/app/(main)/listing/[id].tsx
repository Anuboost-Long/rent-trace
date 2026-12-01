import { ListingPhoto, ListingUnit } from '@/@types/listing/type';
import { handleGetContactRequests } from '@/api/services/contact/action';
import { ContactAtom } from '@/api/services/contact/jotai';
import { handleGetListing } from '@/api/services/listing/action';
import { ListingAtom } from '@/api/services/listing/jotai';
import ContactCard from '@/components/app/contact-card';
import ContactSheet from '@/components/app/contact-sheet';
import ListingActionBar from '@/components/app/listing-action-bar';
import ListingUnitCard from '@/components/app/listing-unit-card';
import PhotoGallery, { orderedPhotos } from '@/components/app/photo-gallery';
import PhotoViewer from '@/components/app/photo-viewer';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import EmptyState from '@/components/common/empty-state';
import ReadMore from '@/components/common/read-more';
import StatusPill from '@/components/common/status-pill';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius, Space } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import { PropertyTypeLabel, formatListingRent } from '@/constants/resources/listing-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import { ChatCircleText, MapPin, ShieldCheck } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import {
	RefreshControl,
	ScrollView,
	StyleSheet,
	Text,
	useWindowDimensions,
	View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Viewing = { photos: ListingPhoto[]; startAt: number; title: string };

function Fact({ label, value }: Readonly<{ label: string; value: string }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.fact}>
			<Text style={themeStyle.factLabel}>{label}</Text>
			<Text style={themeStyle.factValue} numberOfLines={1}>
				{value}
			</Text>
		</View>
	);
}

export default function ListingScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { top } = useSafeAreaInsets();
	const { width: windowWidth } = useWindowDimensions();
	const width = Math.min(windowWidth, Dimension.ContentMaxWidth);
	const { id } = useLocalSearchParams<{ id: string }>();
	const listingId = Number(id);
	const { isAuthenticated, isTenant, isLandlord } = useSession();
	const mayAskForContact = usePermission().can(Permission.ContactSend);
	const { detail, detail_loading, detail_error, detail_gone } = useAtomValue(ListingAtom);
	const { requests } = useAtomValue(ContactAtom);
	const [contactOpen, setContactOpen] = useState(false);
	const [viewing, setViewing] = useState<Viewing | null>(null);
	const listing = detail?.id === listingId ? detail : null;
	const earlier = requests.find(
		(request) =>
			request.listing.id === listingId && ['PENDING', 'ACCEPTED'].includes(request.status)
	);
	const landlordContact = earlier?.status === 'ACCEPTED' ? earlier.landlord : null;

	useEffect(() => {
		handleGetListing(listingId);
	}, [listingId]);

	useEffect(() => {
		if (isTenant) handleGetContactRequests();
	}, [isTenant]);

	const openUnitPhotos = (unit: ListingUnit, index: number) =>
		setViewing({
			photos: orderedPhotos(unit.photos),
			startAt: index,
			title: `${listing?.title}, ${unit.name}`
		});

	const action = !listing ? null : !isAuthenticated ? (
		<Button
			label="Log in to get in touch"
			onPress={() => NavigationHelper.login(`/listing/${listingId}`)}
		/>
	) : isLandlord ? (
		<Button label="Tenants only" variant="tonal" disable />
	) : earlier ? (
		<Button
			label={earlier.status === 'ACCEPTED' ? 'Request accepted' : 'Request sent'}
			variant="tonal"
			disable
		/>
	) : mayAskForContact ? (
		<Button label="Request contact" icon={ChatCircleText} onPress={() => setContactOpen(true)} />
	) : null;

	if (!listing) {
		return (
			<View style={[themeStyle.screen, { paddingTop: top + 64 }]}>
				<View style={themeStyle.state}>
					{detail_gone ? (
						<EmptyState
							title="This rental is no longer listed"
							message="The landlord has unpublished it or it has been leased."
							actionLabel="Back to results"
							onAction={NavigationHelper.back}
						/>
					) : null}
					{detail_error ? (
						<Banner
							title={detail_error}
							actionLabel="Try again"
							onAction={() => handleGetListing(listingId)}
						/>
					) : null}
					{detail_loading ? (
						<>
							<SkeletonBlock height={width * 0.9} radius={Radius.card} />
							<SkeletonBlock height={32} width="70%" />
							<SkeletonBlock height={90} radius={Radius.card} />
						</>
					) : null}
				</View>
			</View>
		);
	}

	return (
		<View style={themeStyle.screen}>
			<ScrollView
				contentInsetAdjustmentBehavior="never"
				showsVerticalScrollIndicator={false}
				contentContainerStyle={themeStyle.scroll}
				refreshControl={
					<RefreshControl
						refreshing={detail_loading}
						onRefresh={() => handleGetListing(listingId)}
						tintColor={theme.colors.Primary}
						progressViewOffset={top + 56}
					/>
				}
			>
				<View style={{ width }}>
					<PhotoGallery
						variant="hero"
						width={width}
						listingId={listing.id}
						photos={listing.photos}
						onOpen={(index) =>
							setViewing({
								photos: orderedPhotos(listing.photos),
								startAt: index,
								title: listing.title
							})
						}
					/>

					<View style={themeStyle.sheet}>
						<View style={themeStyle.headline}>
							<StatusPill
								label={PropertyTypeLabel[listing.property_type] ?? listing.property_type}
								tone="primary"
							/>
							<Text accessibilityRole="header" style={themeStyle.title}>
								{listing.title}
							</Text>
							<View style={themeStyle.place}>
								<MapPin size={18} color={theme.colors.TextSecondary} />
								<Text
									style={themeStyle.placeText}
								>{`${listing.suburb} ${listing.state} ${listing.postcode}`}</Text>
							</View>
						</View>

						<Card padded={false}>
							<View style={themeStyle.facts}>
								<Fact
									label="Rent"
									value={formatListingRent(listing.from_rent).replace(' per ', ' / ')}
								/>
								<View style={themeStyle.rule} />
								<Fact
									label={listing.unit_count === 1 ? 'Unit' : 'Units'}
									value={String(listing.unit_count)}
								/>
								<View style={themeStyle.rule} />
								<Fact label="Photos" value={String(listing.photo_count)} />
							</View>
						</Card>

						{listing.public_description ? (
							<View style={themeStyle.section}>
								<Text accessibilityRole="header" style={themeStyle.heading}>
									About this place
								</Text>
								<ReadMore text={listing.public_description} />
							</View>
						) : null}

						{listing.units.length > 0 ? (
							<View style={themeStyle.section}>
								<Text accessibilityRole="header" style={themeStyle.heading}>
									{listing.units.length === 1 ? 'The unit' : 'Available units'}
								</Text>
								{listing.units.map((unit) => (
									<ListingUnitCard
										key={unit.id}
										listingId={listing.id}
										unit={unit}
										onOpenPhotos={openUnitPhotos}
									/>
								))}
							</View>
						) : null}

						{landlordContact ? (
							<View style={themeStyle.section}>
								<Text accessibilityRole="header" style={themeStyle.heading}>
									Landlord contact
								</Text>
								<ContactCard landlord={landlordContact} />
							</View>
						) : null}

						{isLandlord ? (
							<Banner
								tone="info"
								title="Only tenants can request contact"
								message="Log in with a tenant account to message this landlord."
							/>
						) : null}
						{detail_error ? (
							<Banner
								title={detail_error}
								actionLabel="Try again"
								onAction={() => handleGetListing(listingId)}
							/>
						) : null}

						<View style={themeStyle.privacy}>
							<ShieldCheck size={22} color={theme.colors.Primary} />
							<View style={themeStyle.privacyText}>
								{listing.listed_by ? (
									<Text style={themeStyle.listedBy}>{`Listed by ${listing.listed_by}`}</Text>
								) : null}
								<Text style={themeStyle.privacyNote}>
									Only details the landlord published are shown. Condition records, documents and
									contact details are never public.
								</Text>
							</View>
						</View>
					</View>
				</View>
			</ScrollView>

			<ListingActionBar
				label={listing.from_rent && listing.unit_count > 1 ? 'From' : 'Rent'}
				price={formatListingRent(listing.from_rent)}
			>
				{action}
			</ListingActionBar>

			{contactOpen ? (
				<ContactSheet
					visible
					listingId={listing.id}
					units={listing.units}
					onClose={() => setContactOpen(false)}
				/>
			) : null}
			{viewing ? (
				<PhotoViewer
					listingId={listing.id}
					photos={viewing.photos}
					startAt={viewing.startAt}
					title={viewing.title}
					onClose={() => setViewing(null)}
				/>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: color.Background },
		state: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			gap: 16
		},
		scroll: { alignItems: 'center', paddingBottom: 32 },
		sheet: {
			marginTop: -28,
			backgroundColor: color.Background,
			borderTopLeftRadius: Radius.sheet,
			borderTopRightRadius: Radius.sheet,
			paddingHorizontal: Space.screen,
			paddingTop: 24,
			gap: 24
		},
		headline: { gap: 10 },
		title: { ...Type.largeTitle, color: color.Text },
		place: { flexDirection: 'row', alignItems: 'center', gap: 6 },
		placeText: { ...Type.body, color: color.TextSecondary },
		facts: { flexDirection: 'row', alignItems: 'stretch', paddingVertical: 16 },
		fact: { flex: 1, alignItems: 'center', gap: 4, paddingHorizontal: 8 },
		factLabel: { ...Type.footnote, color: color.TextSecondary },
		factValue: { ...Type.bodyStrong, color: color.Text },
		rule: { width: StyleSheet.hairlineWidth, backgroundColor: color.Border },
		section: { gap: 12 },
		heading: { ...Type.title, color: color.Text },
		privacy: {
			flexDirection: 'row',
			gap: 12,
			padding: 16,
			borderRadius: Radius.card,
			backgroundColor: color.PrimarySoft
		},
		privacyText: { flex: 1, gap: 4 },
		listedBy: { ...Type.callout, fontWeight: '600', color: color.Text },
		privacyNote: { ...Type.footnote, color: color.TextSecondary }
	});
