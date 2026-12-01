import { PropertyDetail, PropertyFile } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { LandlordPropertiesAtom } from '@/api/services/landlord/jotai';
import { propertyFileUrl } from '@/api/services/landlord/property-action';
import Touchable from '@/components/button/touchable';
import RemoteImage from '@/components/common/remote-image';
import SectionTitle from '@/components/common/section-title';
import { Radius, Space } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { LinearGradient } from 'expo-linear-gradient';
import { useAtomValue } from 'jotai';
import { HouseLineIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const SHOWN = 6;

export default function PropertyStrip() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { items } = useAtomValue(LandlordPropertiesAtom);
	const shown = items.slice(0, SHOWN);
	const idsKey = shown.map((property) => property.id).join(',');
	const [covers, setCovers] = useState<Record<number, PropertyFile>>({});

	useEffect(() => {
		if (!idsKey) return;
		let current = true;
		const ids = idsKey.split(',').map(Number);
		void Promise.all(
			ids.map(async (id) => {
				const result = await ApiService({ url: EndPoints.landlord_property(id) });
				if (isException(result)) return null;
				const photos = (result.data as PropertyDetail).files.filter(
					(file) => file.kind === 'PHOTO'
				);
				const cover = photos.find((file) => file.is_cover) ?? photos[0];
				return cover ? ([id, cover] as const) : null;
			})
		).then((pairs) => {
			if (current) setCovers(Object.fromEntries(pairs.filter((pair) => pair !== null)));
		});
		return () => {
			current = false;
		};
	}, [idsKey]);

	if (shown.length === 0) return null;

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
				{shown.map((property) => {
					const name = property.property_name ?? property.address_line_1;
					const cover = covers[property.id];
					return (
						<Touchable
							key={property.id}
							feedback="scale"
							hitSlop={0}
							accessibilityLabel={`Property ${name}`}
							onPress={() =>
								NavigationHelper.push({ pathname: ScreenRoutes.Main.property(property.id) })
							}
							style={themeStyle.card}
						>
							<RemoteImage
								uri={cover ? propertyFileUrl(property.id, cover) : null}
								authorized
								label={name}
								style={StyleSheet.absoluteFill}
								fallback={
									<View style={themeStyle.noPhoto}>
										<HouseLineIcon size={40} color={theme.colors.Primary} weight="duotone" />
									</View>
								}
							/>
							<LinearGradient
								colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.72)']}
								style={themeStyle.shade}
							/>
							<View style={themeStyle.caption}>
								<Text style={themeStyle.name} numberOfLines={1}>
									{name}
								</Text>
								<Text style={themeStyle.place} numberOfLines={1}>
									{`${property.suburb} ${property.state} · ${property.unit_count} unit${property.unit_count === 1 ? '' : 's'}`}
								</Text>
							</View>
						</Touchable>
					);
				})}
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
		noPhoto: { flex: 1, alignItems: 'center', justifyContent: 'center' },
		shade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 },
		caption: { position: 'absolute', left: 14, right: 14, bottom: 12, gap: 2 },
		name: { ...Type.headline, color: '#FFFFFF' },
		place: { ...Type.footnote, color: 'rgba(255,255,255,0.8)' }
	});
