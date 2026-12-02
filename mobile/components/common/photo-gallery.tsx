import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import EmptyState from '@/components/common/empty-state';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import * as MediaLibrary from 'expo-media-library/legacy';
import { CheckIcon, ImagesIcon, XIcon } from 'phosphor-react-native';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
	FlatList,
	Image,
	Linking,
	Modal,
	StyleSheet,
	Text,
	useWindowDimensions,
	View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PAGE_SIZE = 60;
const COLUMNS = 3;
const GAP = 2;

export type GalleryAsset = MediaLibrary.Asset;

type PhotoGalleryProp = {
	/** How many photos may be chosen; 1 means tapping a photo picks it. */
	limit: number;
	onDone: (assets: GalleryAsset[] | null) => void;
};

type Access = 'checking' | 'all' | 'limited' | 'denied';

/**
 * Our own photo grid. It lists only what the app is allowed to see, so when someone chose
 * "Select Photos" on iOS they get just those photos, not their whole library.
 */
export default function PhotoGallery({ limit, onDone }: Readonly<PhotoGalleryProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { width } = useWindowDimensions();
	const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;
	const [access, setAccess] = useState<Access>('checking');
	const [assets, setAssets] = useState<MediaLibrary.Asset[]>([]);
	const [chosen, setChosen] = useState<MediaLibrary.Asset[]>([]);
	const [loaded, setLoaded] = useState(false);
	const cursor = useRef<{ after?: string; more: boolean }>({ more: true });
	const loading = useRef(false);
	const single = limit === 1;

	const loadMore = useCallback(async (fromStart = false) => {
		if (loading.current || (!fromStart && !cursor.current.more)) return;
		loading.current = true;
		try {
			const page = await MediaLibrary.getAssetsAsync({
				mediaType: 'photo',
				first: PAGE_SIZE,
				sortBy: [['creationTime', false]],
				...(fromStart ? {} : { after: cursor.current.after })
			});
			cursor.current = { after: page.endCursor, more: page.hasNextPage };
			setAssets((current) => (fromStart ? page.assets : [...current, ...page.assets]));
			setLoaded(true);
		} finally {
			loading.current = false;
		}
	}, []);

	const show = useCallback(
		async (permission: MediaLibrary.PermissionResponse) => {
			if (!permission.granted) return setAccess('denied');
			setAccess(permission.accessPrivileges === 'limited' ? 'limited' : 'all');
			cursor.current = { more: true };
			await loadMore(true);
		},
		[loadMore]
	);

	useEffect(() => {
		let open = true;
		void MediaLibrary.requestPermissionsAsync(false, ['photo']).then((permission) => {
			if (open) void show(permission);
		});
		return () => {
			open = false;
		};
	}, [show]);

	const manage = async () => {
		await MediaLibrary.presentPermissionsPickerAsync(['photo']);
		await show(await MediaLibrary.getPermissionsAsync(false, ['photo']));
	};

	const toggle = (asset: MediaLibrary.Asset) => {
		if (single) return setChosen([asset]);
		const already = chosen.some((item) => item.id === asset.id);
		if (already) return setChosen(chosen.filter((item) => item.id !== asset.id));
		if (chosen.length < limit) setChosen([...chosen, asset]);
	};

	const full = !single && chosen.length >= limit;
	let doneLabel = 'Choose a photo';
	if (!single)
		doneLabel = chosen.length === 0 ? 'Choose photos' : `Add ${chosen.length} of ${limit}`;

	return (
		<Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={() => onDone(null)}>
			<SafeAreaView style={themeStyle.root} edges={['top', 'bottom']}>
				<View style={themeStyle.header}>
					<Touchable
						accessibilityLabel="Close"
						onPress={() => onDone(null)}
						style={themeStyle.close}
					>
						<XIcon size={22} color={theme.colors.Text} />
					</Touchable>
					<Text accessibilityRole="header" style={themeStyle.title}>
						{single ? 'Choose a photo' : `Choose up to ${limit}`}
					</Text>
					<View style={themeStyle.close} />
				</View>

				{access === 'limited' ? (
					<View style={themeStyle.notice}>
						<Text style={themeStyle.noticeText}>
							RentTrace can only see the photos you allowed.
						</Text>
						<Button
							label="Manage"
							variant="quiet"
							onPress={manage}
							buttonStyle={themeStyle.manage}
						/>
					</View>
				) : null}

				{access === 'denied' ? (
					<EmptyState
						icon={ImagesIcon}
						title="Photo access is off"
						message="Allow photos for RentTrace in your phone's Settings to choose one."
						actionLabel="Open Settings"
						onAction={() => Linking.openSettings()}
					/>
				) : null}

				{loaded && assets.length === 0 && access !== 'denied' ? (
					<EmptyState
						icon={ImagesIcon}
						title="No photos to show"
						message={
							access === 'limited'
								? 'You have not allowed any photos yet. Tap Manage to choose some.'
								: 'There are no photos on this phone yet.'
						}
					/>
				) : null}

				<FlatList
					data={assets}
					keyExtractor={(asset) => asset.id}
					numColumns={COLUMNS}
					columnWrapperStyle={{ gap: GAP }}
					contentContainerStyle={{ gap: GAP }}
					onEndReachedThreshold={0.6}
					onEndReached={() => void loadMore()}
					renderItem={({ item }) => {
						const index = chosen.findIndex((asset) => asset.id === item.id);
						const picked = index >= 0;
						return (
							<Touchable
								accessibilityRole="button"
								accessibilityLabel={picked ? `Selected photo ${index + 1}` : 'Photo'}
								feedback="fade"
								haptic={false}
								hitSlop={0}
								onPress={() => toggle(item)}
								style={{ width: size, height: size }}
							>
								<Image source={{ uri: item.uri }} style={themeStyle.photo} />
								{picked ? (
									<View style={themeStyle.selectedOverlay}>
										<View style={themeStyle.badge}>
											{single ? (
												<CheckIcon size={14} color={theme.colors.OnPrimary} weight="bold" />
											) : (
												<Text style={themeStyle.badgeText}>{index + 1}</Text>
											)}
										</View>
									</View>
								) : null}
							</Touchable>
						);
					}}
				/>

				<View style={themeStyle.footer}>
					{full ? <Text style={themeStyle.limitNote}>That is the most you can add.</Text> : null}
					<Button label={doneLabel} disable={chosen.length === 0} onPress={() => onDone(chosen)} />
				</View>
			</SafeAreaView>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		root: { flex: 1, backgroundColor: color.Background },
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingHorizontal: 12,
			paddingVertical: 8
		},
		close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
		title: { ...Type.headline, color: color.Text },
		notice: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 8,
			marginHorizontal: 16,
			marginBottom: 8,
			paddingLeft: 14,
			borderRadius: Radius.control,
			backgroundColor: color.PrimarySoft
		},
		noticeText: { ...Type.footnote, color: color.Text, flex: 1 },
		manage: { height: 40 },
		photo: { width: '100%', height: '100%', backgroundColor: color.SurfaceMuted },
		selectedOverlay: {
			...StyleSheet.absoluteFill,
			backgroundColor: 'rgba(10, 100, 214, 0.28)',
			alignItems: 'flex-end',
			padding: 6
		},
		badge: {
			width: 24,
			height: 24,
			borderRadius: 12,
			backgroundColor: color.Primary,
			alignItems: 'center',
			justifyContent: 'center'
		},
		badgeText: { ...Type.footnote, color: color.OnPrimary, fontWeight: '700' },
		footer: { padding: 16, gap: 8 },
		limitNote: { ...Type.footnote, color: color.TextSecondary, textAlign: 'center' }
	});
