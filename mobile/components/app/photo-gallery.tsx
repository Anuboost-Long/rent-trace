import { ListingPhoto } from '@/@types/listing/type';
import { EndPoints } from '@/api/api-config';
import Touchable from '@/components/button/touchable';
import RemoteImage from '@/components/common/remote-image';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

type PhotoGalleryProp = {
	listingId: number;
	photos: ListingPhoto[];
	width: number;
	/** `hero` runs edge to edge with a count badge on the photo; `inline` is a rounded carousel with a caption below. */
	variant?: 'hero' | 'inline';
	onOpen?: (index: number) => void;
};

export const orderedPhotos = (photos: ListingPhoto[]) =>
	[...photos].sort((a, b) => Number(b.is_cover) - Number(a.is_cover));

/** The frame (radius and clipping) belongs to the carousel, so its corners hold still while photos slide under them. */
export default function PhotoGallery({
	listingId,
	photos,
	width,
	variant = 'inline',
	onOpen
}: Readonly<PhotoGalleryProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [index, setIndex] = useState(0);
	const ordered = orderedPhotos(photos);
	const hero = variant === 'hero';
	const photoStyle = [hero ? themeStyle.heroPhoto : themeStyle.inlinePhoto, { width }];

	if (ordered.length === 0) {
		return (
			<View style={[hero ? themeStyle.heroFrame : themeStyle.frame, { width }]}>
				<RemoteImage uri={null} style={photoStyle} />
			</View>
		);
	}

	return (
		<View style={{ width }}>
			<View style={[hero ? themeStyle.heroFrame : themeStyle.frame, { width }]}>
				<FlatList
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					data={ordered}
					keyExtractor={(photo) => String(photo.id)}
					onMomentumScrollEnd={(event) =>
						setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
					}
					renderItem={({ item, index: position }) => (
						<Touchable
							accessibilityRole="imagebutton"
							accessibilityLabel="Open photo"
							feedback="dim"
							hitSlop={0}
							onPress={onOpen ? () => onOpen(position) : undefined}
						>
							<RemoteImage
								uri={EndPoints.listing_photo(listingId, item.id)}
								label={item.caption ?? 'Photo of the rental'}
								style={photoStyle}
							/>
						</Touchable>
					)}
				/>
				{hero && ordered.length > 1 ? (
					<View style={themeStyle.badge} accessibilityLiveRegion="polite">
						<Text style={themeStyle.badgeText}>{`${index + 1} / ${ordered.length}`}</Text>
					</View>
				) : null}
			</View>
			{!hero ? (
				<Text
					accessibilityLiveRegion="polite"
					style={themeStyle.count}
				>{`${index + 1} of ${ordered.length} ${ordered.length === 1 ? 'photo' : 'photos'}`}</Text>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		frame: {
			borderRadius: Radius.card,
			overflow: 'hidden',
			backgroundColor: color.SurfaceMuted
		},
		heroFrame: { overflow: 'hidden', backgroundColor: color.SurfaceMuted },
		inlinePhoto: { aspectRatio: 4 / 3 },
		heroPhoto: { aspectRatio: 1 },
		badge: {
			position: 'absolute',
			right: 16,
			bottom: 44,
			borderRadius: Radius.pill,
			paddingHorizontal: 12,
			paddingVertical: 6,
			backgroundColor: 'rgba(16,39,73,0.72)'
		},
		badgeText: { ...Type.caption, color: '#FFFFFF' },
		count: { ...Type.footnote, color: color.TextSecondary, marginTop: 8 }
	});
