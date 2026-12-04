import { EndPoints } from '@/api/api-config';
import Touchable from '@/components/button/touchable';
import RemoteImage from '@/components/common/remote-image';
import { Dimension } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { X } from 'phosphor-react-native';
import { useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type PhotoViewerProp = {
	listingId?: number;
	/** For photos that are not listing photos: the address of one photo. */
	urlFor?: (photoId: number) => string;
	authorized?: boolean;
	photos: { id: number; caption: string | null }[];
	startAt: number;
	title: string;
	onClose: () => void;
};

/** Full-screen photos on black: swipe between them, captions below, close at the top. */
export default function PhotoViewer({
	listingId,
	urlFor,
	authorized = false,
	photos,
	startAt,
	title,
	onClose
}: Readonly<PhotoViewerProp>) {
	const { top, bottom } = useSafeAreaInsets();
	const [index, setIndex] = useState(startAt);
	const width = Dimension.ScreenWidth;
	const caption = photos[index]?.caption;

	return (
		<Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent>
			<View style={styles.screen} accessibilityViewIsModal>
				<View style={[styles.top, { paddingTop: top + 8 }]}>
					<Text
						style={styles.count}
						accessibilityLiveRegion="polite"
					>{`${index + 1} of ${photos.length}`}</Text>
					<Touchable
						accessibilityLabel="Close photos"
						feedback="scale"
						onPress={onClose}
						style={styles.close}
					>
						<X size={22} color="#FFFFFF" />
					</Touchable>
				</View>
				<FlatList
					horizontal
					pagingEnabled
					showsHorizontalScrollIndicator={false}
					data={photos}
					initialScrollIndex={startAt}
					getItemLayout={(_, position) => ({
						length: width,
						offset: width * position,
						index: position
					})}
					keyExtractor={(photo) => String(photo.id)}
					onMomentumScrollEnd={(event) =>
						setIndex(Math.round(event.nativeEvent.contentOffset.x / width))
					}
					renderItem={({ item }) => (
						<RemoteImage
							fit="contain"
							uri={urlFor ? urlFor(item.id) : EndPoints.listing_photo(listingId ?? 0, item.id)}
							authorized={authorized}
							label={item.caption ?? title}
							style={{ width, height: '100%', backgroundColor: '#000000' }}
						/>
					)}
				/>
				<View style={[styles.bottom, { paddingBottom: bottom + 16 }]}>
					<Text style={styles.title}>{title}</Text>
					{caption ? <Text style={styles.caption}>{caption}</Text> : null}
				</View>
			</View>
		</Modal>
	);
}

const styles = StyleSheet.create({
	screen: { flex: 1, backgroundColor: '#000000' },
	top: {
		position: 'absolute',
		top: 0,
		left: 0,
		right: 0,
		zIndex: 5,
		paddingHorizontal: 16,
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center'
	},
	count: { ...Type.callout, color: '#FFFFFF', fontWeight: '600' },
	close: {
		width: 44,
		height: 44,
		borderRadius: 22,
		backgroundColor: 'rgba(255,255,255,0.16)',
		alignItems: 'center',
		justifyContent: 'center'
	},
	bottom: {
		position: 'absolute',
		bottom: 0,
		left: 0,
		right: 0,
		paddingHorizontal: 20,
		paddingTop: 16,
		gap: 4,
		backgroundColor: 'rgba(0,0,0,0.45)'
	},
	title: { ...Type.bodyStrong, color: '#FFFFFF' },
	caption: { ...Type.callout, color: 'rgba(255,255,255,0.8)' }
});
