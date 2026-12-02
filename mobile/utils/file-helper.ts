import { ApiKey } from '@/api/api-config';
import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import { Alert } from '@/components/common/alert';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as MediaLibrary from 'expo-media-library/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export type PickedFile = { uri: string; name: string; mimeType: string; size?: number };

export const MAX_FILE_BYTES = 10_000_000;

const nameFrom = (uri: string, fallback: string) => uri.split('/').pop()?.split('?')[0] || fallback;

export type Source = 'camera' | 'library' | 'file';

export type AskSource = (files: boolean, title: string) => Promise<Source | null>;

export type GalleryOptions = { multiple: boolean; limit: number };

/** What a screen hands to the pickers: the source prompt and our own photo gallery. */
export type Picker = {
	ask: AskSource;
	gallery: (options: GalleryOptions) => Promise<MediaLibrary.Asset[]>;
};

const MAX_EDGE = 1600;
const PROFILE_EDGE = 512;

const SHEET_CLOSE_MS = 320;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const asPicked = (asset: ImagePicker.ImagePickerAsset): PickedFile => ({
	uri: asset.uri,
	name: asset.fileName ?? nameFrom(asset.uri, 'photo.jpg'),
	mimeType: asset.mimeType ?? 'image/jpeg',
	size: asset.fileSize
});

/** Drops files the server would refuse and tells the person which ones and why. */
const withinSizeLimit = (files: PickedFile[]) => {
	const tooBig = files.filter((file) => (file.size ?? 0) > MAX_FILE_BYTES);
	if (tooBig.length > 0) {
		Alert.show(
			tooBig.length === 1 ? 'That file is too large' : 'Some files are too large',
			`${tooBig.map((file) => file.name).join(', ')} ${tooBig.length === 1 ? 'is' : 'are'} over 10 MB. Choose a smaller one.`
		);
	}
	return files.filter((file) => !tooBig.includes(file));
};

/** Turns a picked image into a JPEG that fits the upload limit; a square crop for profile photos. */
const prepare = async (uri: string, name: string, square: boolean): Promise<PickedFile> => {
	const base = await ImageManipulator.manipulate(uri).renderAsync();
	let context = ImageManipulator.manipulate(base);
	if (square) {
		const edge = Math.min(base.width, base.height);
		context = context
			.crop({
				originX: (base.width - edge) / 2,
				originY: (base.height - edge) / 2,
				width: edge,
				height: edge
			})
			.resize({ width: PROFILE_EDGE });
	} else if (Math.max(base.width, base.height) > MAX_EDGE) {
		context = context.resize(
			base.width >= base.height ? { width: MAX_EDGE } : { height: MAX_EDGE }
		);
	}
	const saved = await (
		await context.renderAsync()
	).saveAsync({
		format: SaveFormat.JPEG,
		compress: 0.85
	});
	return {
		uri: saved.uri,
		name: `${name.replace(/\.[^.]+$/, '')}.jpg`,
		mimeType: 'image/jpeg',
		size: new File(saved.uri).size
	};
};

const takePhoto = async (square: boolean): Promise<PickedFile[]> => {
	const permission = await ImagePicker.requestCameraPermissionsAsync();
	if (!permission.granted) {
		Alert.show(
			'Camera access is off',
			"Allow the camera for RentTrace in your phone's Settings, then try again."
		);
		return [];
	}
	const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
	if (result.canceled) return [];
	const photo = result.assets[0];
	return withinSizeLimit([await prepare(photo.uri, asPicked(photo).name, square)]);
};

/** The browser has no photo library to list, so the web keeps the system picker. */
const choosePhotosOnWeb = async (multiple: boolean, limit?: number): Promise<PickedFile[]> => {
	const result = await ImagePicker.launchImageLibraryAsync({
		mediaTypes: ['images'],
		allowsMultipleSelection: multiple,
		...(multiple && limit ? { selectionLimit: limit } : {}),
		quality: 0.85
	});
	return result.canceled ? [] : withinSizeLimit(result.assets.map(asPicked));
};

const choosePhotos = async (
	picker: Picker,
	multiple: boolean,
	limit: number | undefined,
	square: boolean
): Promise<PickedFile[]> => {
	if (Platform.OS === 'web') return choosePhotosOnWeb(multiple, limit);
	const assets = await picker.gallery({ multiple, limit: multiple ? (limit ?? 10) : 1 });
	const files: PickedFile[] = [];
	for (const asset of assets) {
		const info = await MediaLibrary.getAssetInfoAsync(asset, { shouldDownloadFromNetwork: true });
		files.push(await prepare(info.localUri ?? asset.uri, asset.filename, square));
	}
	return withinSizeLimit(files);
};

const chooseDocument = async (): Promise<PickedFile[]> => {
	const result = await DocumentPicker.getDocumentAsync({
		type: ['application/pdf', 'image/jpeg', 'image/png'],
		copyToCacheDirectory: true
	});
	if (result.canceled) return [];
	const asset = result.assets[0];
	return withinSizeLimit([
		{
			uri: asset.uri,
			name: asset.name,
			mimeType: asset.mimeType ?? 'application/pdf',
			size: asset.size
		}
	]);
};

type PickOptions = { multiple?: boolean; limit?: number; square?: boolean };

/** Asks where to get it from, waits for the sheet to close, then opens that picker. */
const pickFrom = async (
	picker: Picker,
	files: boolean,
	title: string,
	{ multiple = false, limit, square = false }: PickOptions
) => {
	const source = await picker.ask(files, title);
	if (!source) return [];
	await wait(SHEET_CLOSE_MS);
	if (source === 'camera') return takePhoto(square);
	if (source === 'file') return chooseDocument();
	return choosePhotos(picker, multiple, limit, square);
};

export const pickPaper = async (picker: Picker): Promise<PickedFile | null> =>
	(await pickFrom(picker, true, 'Add a paper', {}))[0] ?? null;

/** `limit` is how many more photos fit; the gallery stops the person at that many. */
export const pickPhotos = async (
	picker: Picker,
	{ multiple = true, limit, square = false }: PickOptions = {}
): Promise<PickedFile[]> =>
	pickFrom(picker, false, multiple ? 'Add photos' : 'Add a photo', { multiple, limit, square });

/** A multipart body: plain fields plus one file, built the way each platform expects. */
export const buildForm = async (
	fields: Record<string, string | number | null | undefined>,
	file?: PickedFile
) => {
	const form = new FormData();
	Object.entries(fields).forEach(([key, value]) => {
		if (value !== null && value !== undefined && value !== '') form.append(key, String(value));
	});
	if (file) {
		if (Platform.OS === 'web') {
			form.append('file', await (await fetch(file.uri)).blob(), file.name);
		} else {
			form.append('file', {
				uri: file.uri,
				name: file.name,
				type: file.mimeType
			} as unknown as Blob);
		}
	}
	return form;
};

export const multipartHeader = { 'Content-Type': 'multipart/form-data' };

export const fileSize = (bytes: number) =>
	bytes < 1_000_000
		? `${Math.max(1, Math.round(bytes / 1000))} KB`
		: `${(bytes / 1_000_000).toFixed(1)} MB`;

/** Files sit behind the API key and the person's token, so they are fetched, then opened or shared. */
export const openProtectedFile = async (url: string, name: string) => {
	const { token } = store.get(PersistAtom);
	const headers = {
		'X-API-Key': ApiKey,
		...(token ? { Authorization: `Bearer ${token}` } : {})
	};
	if (Platform.OS === 'web') {
		const response = await fetch(url, { headers });
		if (!response.ok) throw new Error('The file could not be opened.');
		window.open(URL.createObjectURL(await response.blob()), '_blank');
		return;
	}
	const target = new File(Paths.cache, name);
	if (target.exists) target.delete();
	const downloaded = await File.downloadFileAsync(url, target, { headers });
	if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(downloaded.uri);
};
