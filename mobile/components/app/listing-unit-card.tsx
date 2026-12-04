import { ListingUnit } from '@/@types/listing/type';
import { EndPoints } from '@/api/api-config';
import Touchable from '@/components/button/touchable';
import Card from '@/components/common/card';
import FadingScroll from '@/components/common/fading-scroll';
import RemoteImage from '@/components/common/remote-image';
import StatusPill from '@/components/common/status-pill';
import {
	OccupancyLabel,
	UnitTypeLabel,
	formatListingRent
} from '@/constants/resources/listing-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

import { orderedPhotos } from './photo-gallery';

type ListingUnitCardProp = {
	listingId: number;
	unit: ListingUnit;
	onOpenPhotos: (unit: ListingUnit, index: number) => void;
};

export default function ListingUnitCard({
	listingId,
	unit,
	onOpenPhotos
}: Readonly<ListingUnitCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const available = unit.occupancy_status === 'VACANT';
	const photos = orderedPhotos(unit.photos);

	return (
		<Card>
			<View style={themeStyle.top}>
				<View style={themeStyle.text}>
					<Text style={themeStyle.name}>{unit.name}</Text>
					<Text style={themeStyle.type}>{UnitTypeLabel[unit.unit_type] ?? unit.unit_type}</Text>
				</View>
				<Text style={themeStyle.rent}>{formatListingRent(unit.rent)}</Text>
			</View>
			<StatusPill
				label={OccupancyLabel[unit.occupancy_status] ?? unit.occupancy_status}
				tone={available ? 'success' : 'neutral'}
			/>
			{unit.description ? <Text style={themeStyle.description}>{unit.description}</Text> : null}
			{photos.length > 0 ? (
				<FadingScroll inset={16} gap={8} fadeColor={theme.colors.Surface}>
					{photos.map((photo, index) => (
						<Touchable
							key={photo.id}
							accessibilityRole="imagebutton"
							accessibilityLabel={`Open photo ${index + 1} of ${unit.name}`}
							feedback="dim"
							hitSlop={0}
							onPress={() => onOpenPhotos(unit, index)}
						>
							<RemoteImage
								uri={EndPoints.listing_photo(listingId, photo.id)}
								label={photo.caption ?? unit.name}
								style={themeStyle.thumb}
							/>
						</Touchable>
					))}
				</FadingScroll>
			) : null}
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		top: {
			flexDirection: 'row',
			alignItems: 'flex-start',
			justifyContent: 'space-between',
			gap: 12
		},
		text: { flex: 1, gap: 2 },
		name: { ...Type.headline, color: color.Text },
		type: { ...Type.callout, color: color.TextSecondary },
		rent: { ...Type.bodyStrong, color: color.Text },
		description: { ...Type.callout, color: color.TextSecondary },
		thumb: { width: 112, height: 84, borderRadius: 12 }
	});
