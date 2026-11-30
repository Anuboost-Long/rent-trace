import { ListingPhoto } from "@/@types/listing/type";
import { EndPoints } from "@/api/api-config";
import RemoteImage from "@/components/common/remote-image";
import { Dimension, Radius } from "@/constants/dimension";
import { Type } from "@/constants/typography";
import { ThemeColors } from "@/core/theme/theme-types";
import useThemeStyle from "@/hooks/useThemeStyle";
import { useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

type PhotoGalleryProp = {
  listingId: number;
  photos: ListingPhoto[];
  width?: number;
};

/** The frame (radius and clipping) belongs to the carousel, so its corners hold still while photos slide under them. */
export default function PhotoGallery({ listingId, photos, width = Math.min(Dimension.ScreenWidth, Dimension.ContentMaxWidth) - 40 }: Readonly<PhotoGalleryProp>) {
  const { themeStyle } = useThemeStyle(styles);
  const [index, setIndex] = useState(0);
  const ordered = [...photos].sort((a, b) => Number(b.is_cover) - Number(a.is_cover));

  if (ordered.length === 0) {
    return (
      <View style={[themeStyle.frame, { width }]}>
        <RemoteImage uri={null} style={[themeStyle.photo, { width }]} />
      </View>
    );
  }

  return (
    <View style={{ width }}>
      <View style={[themeStyle.frame, { width }]}>
        <FlatList
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          data={ordered}
          keyExtractor={(photo) => String(photo.id)}
          onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => <RemoteImage uri={EndPoints.listing_photo(listingId, item.id)} label={item.caption ?? "Photo of the rental"} style={[themeStyle.photo, { width }]} />}
        />
      </View>
      <Text accessibilityLiveRegion="polite" style={themeStyle.count}>{`${index + 1} of ${ordered.length} ${ordered.length === 1 ? "photo" : "photos"}`}</Text>
    </View>
  );
}

const styles = (color: ThemeColors) =>
  StyleSheet.create({
    frame: { borderRadius: Radius.card, overflow: "hidden", backgroundColor: color.SurfaceMuted },
    photo: { aspectRatio: 4 / 3 },
    count: { ...Type.footnote, color: color.TextSecondary, marginTop: 8 },
  });
