import { ListingSummary } from '@/@types/listing/type';
import { EndPoints } from '@/api/api-config';
import Card from '@/components/common/card';
import RemoteImage from '@/components/common/remote-image';
import { PropertyTypeLabel, formatListingRent } from '@/constants/resources/listing-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { StyleSheet, Text, View } from 'react-native';

export default function ListingCard({ listing }: Readonly<{ listing: ListingSummary }>) {
	const { themeStyle } = useThemeStyle(styles);
	const meta = [
		PropertyTypeLabel[listing.property_type] ?? listing.property_type,
		listing.unit_count === 1 ? '1 unit' : `${listing.unit_count} units`
	].join(' · ');

	return (
		<Card
			padded={false}
			accessibilityLabel={`${listing.title}, ${formatListingRent(listing.from_rent)}`}
			onPress={() =>
				NavigationHelper.push({
					pathname: ScreenRoutes.Main.listing(listing.id)
				})
			}
		>
			<RemoteImage
				uri={
					listing.cover_file_id ? EndPoints.listing_photo(listing.id, listing.cover_file_id) : null
				}
				style={themeStyle.photo}
			/>
			<View style={themeStyle.body}>
				<Text style={themeStyle.rent}>
					{listing.from_rent && listing.unit_count > 1 ? 'From ' : ''}
					{formatListingRent(listing.from_rent)}
				</Text>
				<Text style={themeStyle.title} numberOfLines={1}>
					{listing.title}
				</Text>
				<Text
					style={themeStyle.place}
				>{`${listing.suburb} ${listing.state} ${listing.postcode}`}</Text>
				<Text style={themeStyle.meta}>{meta}</Text>
			</View>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		photo: { width: '100%', aspectRatio: 16 / 10 },
		body: { padding: 18, gap: 2 },
		rent: { ...Type.title, color: color.Text },
		title: { ...Type.bodyStrong, color: color.Text, marginTop: 6 },
		place: { ...Type.callout, color: color.TextSecondary },
		meta: { ...Type.footnote, color: color.TextSecondary, marginTop: 4 }
	});
