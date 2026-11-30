import { PropertySummary } from '@/@types/landlord/type';
import Card from '@/components/common/card';
import IconTile from '@/components/common/icon-tile';
import StatusPill from '@/components/common/status-pill';
import {
	ListingStatusLabel,
	ListingTone,
	PropertyTypeLabel
} from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { HouseLineIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type PropertyCardProp = { property: PropertySummary; onPress: () => void };

export default function PropertyCard({ property, onPress }: Readonly<PropertyCardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const name = property.property_name ?? property.address_line_1;
	return (
		<Card onPress={onPress} accessibilityLabel={`Property ${name}`}>
			<View style={themeStyle.head}>
				<IconTile icon={HouseLineIcon} size={44} />
				<View style={themeStyle.text}>
					<Text style={themeStyle.title} numberOfLines={1}>
						{name}
					</Text>
					<Text style={themeStyle.note} numberOfLines={2}>
						{`${property.address_line_1}, ${property.suburb} ${property.state} ${property.postcode}`}
					</Text>
				</View>
			</View>
			<View style={themeStyle.pills}>
				<StatusPill label={PropertyTypeLabel[property.property_type] ?? property.property_type} />
				<StatusPill
					label={ListingStatusLabel[property.listing_status]}
					tone={ListingTone[property.listing_status]}
				/>
				<StatusPill
					label={`${property.unit_count} unit${property.unit_count === 1 ? '' : 's'}`}
					tone="primary"
				/>
			</View>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
	});
