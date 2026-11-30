import { handleGetContactRequests } from '@/api/services/contact/action';
import { ContactAtom } from '@/api/services/contact/jotai';
import { handleGetListing } from '@/api/services/listing/action';
import { ListingAtom } from '@/api/services/listing/jotai';
import ContactSheet from '@/components/app/contact-sheet';
import PhotoGallery from '@/components/app/photo-gallery';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import StatusPill from '@/components/common/status-pill';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import {
	OccupancyLabel,
	PropertyTypeLabel,
	UnitTypeLabel,
	formatListingRent
} from '@/constants/resources/listing-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import { ChatCircleText } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function ListingScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { id } = useLocalSearchParams<{ id: string }>();
	const listingId = Number(id);
	const { isAuthenticated, isTenant, isLandlord } = useSession();
	const { detail, detail_loading, detail_error, detail_gone } = useAtomValue(ListingAtom);
	const { requests } = useAtomValue(ContactAtom);
	const [contactOpen, setContactOpen] = useState(false);
	const listing = detail?.id === listingId ? detail : null;
	const earlier = requests.find(
		(request) =>
			request.listing.id === listingId && ['PENDING', 'ACCEPTED'].includes(request.status)
	);

	useEffect(() => {
		handleGetListing(listingId);
	}, [listingId]);

	useEffect(() => {
		if (isTenant) handleGetContactRequests();
	}, [isTenant]);

	const cta = !listing ? undefined : !isAuthenticated ? (
		<Button
			label="Log in or create an account"
			onPress={() => NavigationHelper.login(`/listing/${listingId}`)}
		/>
	) : isLandlord ? (
		<Banner
			tone="info"
			title="Only tenants can request contact"
			message="Log in with a tenant account to message this landlord."
		/>
	) : earlier ? (
		<Button
			label={earlier.status === 'ACCEPTED' ? 'Request accepted' : 'Request sent'}
			variant="tonal"
			disable
		/>
	) : (
		<Button label="Request contact" icon={ChatCircleText} onPress={() => setContactOpen(true)} />
	);

	return (
		<Container
			edges={['bottom']}
			footer={cta}
			onRefresh={() => handleGetListing(listingId)}
			refreshing={detail_loading && Boolean(listing)}
		>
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

			{!listing && detail_loading ? (
				<View style={themeStyle.stack}>
					<SkeletonBlock height={260} radius={Radius.card} />
					<SkeletonBlock height={36} width="60%" />
					<SkeletonBlock height={80} radius={Radius.card} />
				</View>
			) : null}

			{listing ? (
				<>
					<PhotoGallery listingId={listing.id} photos={listing.photos} />
					<View style={themeStyle.headline}>
						<Text style={themeStyle.rent}>
							{listing.from_rent && listing.unit_count > 1 ? 'From ' : ''}
							{formatListingRent(listing.from_rent)}
						</Text>
						<Text style={themeStyle.title}>{listing.title}</Text>
						<Text
							style={themeStyle.place}
						>{`${listing.suburb} ${listing.state} ${listing.postcode}`}</Text>
						<StatusPill
							label={PropertyTypeLabel[listing.property_type] ?? listing.property_type}
							tone="primary"
						/>
					</View>

					{listing.units.length > 0 ? (
						<ListGroup title={listing.units.length === 1 ? 'Unit' : 'Units'}>
							{listing.units.map((unit) => (
								<ListRow
									key={unit.id}
									title={unit.name}
									subtitle={`${UnitTypeLabel[unit.unit_type] ?? unit.unit_type} · ${OccupancyLabel[unit.occupancy_status] ?? unit.occupancy_status}`}
									value={formatListingRent(unit.rent)}
								/>
							))}
						</ListGroup>
					) : null}

					{listing.public_description ? (
						<View style={themeStyle.stack}>
							<Text style={themeStyle.heading}>About this place</Text>
							<Text style={themeStyle.body}>{listing.public_description}</Text>
						</View>
					) : null}

					{listing.listed_by ? (
						<Text style={themeStyle.meta}>{`Listed by ${listing.listed_by}`}</Text>
					) : null}
					<Banner
						tone="info"
						title="Only details the landlord published are shown"
						message="Condition records, documents and contact details are never public."
					/>
				</>
			) : null}

			{listing && contactOpen ? (
				<ContactSheet
					visible
					listingId={listing.id}
					units={listing.units}
					onClose={() => setContactOpen(false)}
				/>
			) : null}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 12 },
		headline: { gap: 4 },
		rent: { ...Type.largeTitle, color: color.Text },
		title: { ...Type.headline, color: color.Text, marginTop: 4 },
		place: { ...Type.body, color: color.TextSecondary, marginBottom: 8 },
		heading: { ...Type.headline, color: color.Text },
		body: { ...Type.body, color: color.Text },
		meta: { ...Type.footnote, color: color.TextSecondary }
	});
