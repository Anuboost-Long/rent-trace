import { PropertySummary } from '@/@types/landlord/type';
import { LandlordPropertiesAtom } from '@/api/services/landlord/jotai';
import Touchable from '@/components/button/touchable';
import SectionTitle from '@/components/common/section-title';
import PropertyPhoto from '@/components/landlord/property-photo';
import { Radius, Space } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePropertyCover from '@/hooks/usePropertyCover';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const SHOWN = 6;

function StripCard({ property }: Readonly<{ property: PropertySummary }>) {
	const { themeStyle } = useThemeStyle(styles);
	const cover = usePropertyCover(property.id);
	const name = property.property_name ?? property.address_line_1;
	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			accessibilityLabel={`Property ${name}`}
			onPress={() => NavigationHelper.push({ pathname: ScreenRoutes.Main.property(property.id) })}
			style={themeStyle.card}
		>
			<PropertyPhoto propertyId={property.id} file={cover} label={name} shade={100} />
			<View style={themeStyle.caption}>
				<Text style={themeStyle.name} numberOfLines={1}>
					{name}
				</Text>
				<Text style={themeStyle.place} numberOfLines={1}>
					{`${property.suburb} ${property.state} · ${property.occupied_unit_count} of ${property.unit_count} occupied`}
				</Text>
			</View>
		</Touchable>
	);
}

export default function PropertyStrip() {
	const { themeStyle } = useThemeStyle(styles);
	const { items } = useAtomValue(LandlordPropertiesAtom);
	if (items.length === 0) return null;

	return (
		<View style={themeStyle.stack}>
			<SectionTitle
				title="Your properties"
				actionLabel="See all"
				onAction={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.properties_screen })}
			/>
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				style={themeStyle.bleed}
				contentContainerStyle={themeStyle.row}
			>
				{items.slice(0, SHOWN).map((property) => (
					<StripCard key={property.id} property={property} />
				))}
			</ScrollView>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 12 },
		bleed: { marginHorizontal: -Space.screen },
		row: { paddingHorizontal: Space.screen, gap: 12 },
		card: {
			width: 236,
			height: 168,
			borderRadius: Radius.card,
			overflow: 'hidden',
			backgroundColor: color.PrimarySoft
		},
		caption: { position: 'absolute', left: 14, right: 14, bottom: 12, gap: 2 },
		name: { ...Type.headline, color: '#FFFFFF' },
		place: { ...Type.footnote, color: 'rgba(255,255,255,0.8)' }
	});
