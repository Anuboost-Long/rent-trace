import { PropertySummary } from '@/@types/landlord/type';
import Touchable from '@/components/button/touchable';
import StatusPill from '@/components/common/status-pill';
import { Radius } from '@/constants/dimension';
import {
	ListingStatusLabel,
	ListingTone,
	PropertyTypeLabel
} from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePropertyCover from '@/hooks/usePropertyCover';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

import PropertyPhoto from './property-photo';

type PropertyCardProp = { property: PropertySummary; onPress: () => void };

export default function PropertyCard({ property, onPress }: Readonly<PropertyCardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const cover = usePropertyCover(property.id);
	const name = property.property_name ?? property.address_line_1;
	const units = `${property.unit_count} unit${property.unit_count === 1 ? '' : 's'}`;
	const taken = property.occupied_unit_count;
	const allTaken = property.unit_count > 0 && taken === property.unit_count;

	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			onPress={onPress}
			accessibilityLabel={`Property ${name}`}
			style={themeStyle.card}
		>
			<View style={themeStyle.photo}>
				<PropertyPhoto propertyId={property.id} file={cover} label={name} shade={70} />
				<View style={themeStyle.pill}>
					<StatusPill
						label={ListingStatusLabel[property.listing_status]}
						tone={ListingTone[property.listing_status]}
					/>
				</View>
				{property.unit_count > 0 ? (
					<View style={themeStyle.taken}>
						<StatusPill
							label={
								allTaken
									? 'Occupied'
									: taken > 0
										? `${taken} of ${property.unit_count} occupied`
										: 'Vacant'
							}
							tone={allTaken ? 'success' : taken > 0 ? 'primary' : 'neutral'}
						/>
					</View>
				) : null}
			</View>
			<View style={themeStyle.body}>
				<Text style={themeStyle.title} numberOfLines={1}>
					{name}
				</Text>
				<Text style={themeStyle.note} numberOfLines={1}>
					{`${property.address_line_1}, ${property.suburb} ${property.state} ${property.postcode}`}
				</Text>
				<Text style={themeStyle.meta}>
					{`${PropertyTypeLabel[property.property_type] ?? property.property_type} · ${units}`}
				</Text>
			</View>
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		photo: { height: 168, backgroundColor: color.PrimarySoft },
		pill: { position: 'absolute', top: 12, left: 12 },
		taken: { position: 'absolute', top: 12, right: 12 },
		body: { padding: 14, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		meta: { ...Type.caption, color: color.TextTertiary, marginTop: 4 }
	});
