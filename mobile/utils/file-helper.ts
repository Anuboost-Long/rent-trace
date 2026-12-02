import { ApiKey } from '@/api/api-config';
import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import { Alert } from '@/components/common/alert';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export type PickedFile = { uri: string; name: string; mimeType: string; size?: number };

export const MAX_FILE_BYTES = 10_000_000;

const nameFrom = (uri: string, fallback: string) => uri.split('/').pop()?.split('?')[0] || fallback;

export type Source = 'camera' | 'library' | 'file';

export type AskSource = (files: boolean, title: string) => Promise<Source | null>;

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

const takePhoto = async (): Promise<PickedFile[]> => {
	const permission = await ImagePicker.requestCameraPermissionsAsync();
	if (!permission.granted) {
		Alert.show(
			'Camera access is off',
			"Allow the camera for RentTrace in your phone's Settings, then try again."
		);
		return [];
	}
	const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7 });
	return result.canceled ? [] : withinSizeLimit(result.assets.map(asPicked));
};

const choosePhotos = async (multiple: boolean, limit?: number): Promise<PickedFile[]> => {
	const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
	if (!permission.granted) {
		Alert.show(
			'Photo access is off',
			"Allow photos for RentTrace in your phone's Settings, then try again."
		);
		return [];
	}
	const result = await ImagePicker.launchImageLibraryAsync({
		mediaTypes: ['images'],
		allowsMultipleSelection: multiple,
		...(multiple && limit ? { selectionLimit: limit } : {}),
		quality: 0.85
	});
	return result.canceled ? [] : withinSizeLimit(result.assets.map(asPicked));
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

/** Asks where to get it from, waits for the sheet to close, then opens that picker. */
const pickFrom = async (
	ask: AskSource,
	files: boolean,
	multiple: boolean,
	title: string,
	limit?: number
) => {
	const source = await ask(files, title);
	if (!source) return [];
	await wait(SHEET_CLOSE_MS);
	if (source === 'camera') return takePhoto();
	if (source === 'file') return chooseDocument();
	return choosePhotos(multiple, limit);
};

export const pickPaper = async (ask: AskSource): Promise<PickedFile | null> =>
	(await pickFrom(ask, true, false, 'Add a paper'))[0] ?? null;

/** `limit` is how many more photos fit; the library stops the person at that many. */
export const pickPhotos = async (
	ask: AskSource,
	multiple = true,
	limit?: number
): Promise<PickedFile[]> =>
	pickFrom(ask, false, multiple, multiple ? 'Add photos' : 'Add a photo', limit);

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
