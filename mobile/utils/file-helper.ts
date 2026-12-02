import { ApiKey } from '@/api/api-config';
import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import { Alert } from '@/components/common/alert';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { ActionSheetIOS, Alert as NativeAlert, Platform } from 'react-native';

export type PickedFile = { uri: string; name: string; mimeType: string };

const nameFrom = (uri: string, fallback: string) => uri.split('/').pop()?.split('?')[0] || fallback;

type Source = 'camera' | 'library' | 'file';

const SHEET_CLOSE_MS = 320;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const asPicked = (asset: ImagePicker.ImagePickerAsset): PickedFile => ({
	uri: asset.uri,
	name: asset.fileName ?? nameFrom(asset.uri, 'photo.jpg'),
	mimeType: asset.mimeType ?? 'image/jpeg'
});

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
	return result.canceled ? [] : result.assets.map(asPicked);
};

const choosePhotos = async (multiple: boolean): Promise<PickedFile[]> => {
	const result = await ImagePicker.launchImageLibraryAsync({
		mediaTypes: ['images'],
		allowsMultipleSelection: multiple,
		quality: 0.85
	});
	return result.canceled ? [] : result.assets.map(asPicked);
};

const chooseDocument = async (): Promise<PickedFile[]> => {
	const result = await DocumentPicker.getDocumentAsync({
		type: ['application/pdf', 'image/jpeg', 'image/png'],
		copyToCacheDirectory: true
	});
	if (result.canceled) return [];
	const asset = result.assets[0];
	return [{ uri: asset.uri, name: asset.name, mimeType: asset.mimeType ?? 'application/pdf' }];
};

const LABEL: Record<Source, string> = {
	camera: 'Take a photo',
	library: 'Choose from your photos',
	file: 'Choose a file'
};

/** The phone's own action sheet: it opens at once, and works over any sheet already on screen. */
const askSource = (files: boolean, title: string) =>
	new Promise<Source | null>((resolve) => {
		const sources: Source[] = files ? ['camera', 'library', 'file'] : ['camera', 'library'];
		if (Platform.OS === 'web') return resolve(files ? 'file' : 'library');
		if (Platform.OS === 'ios') {
			ActionSheetIOS.showActionSheetWithOptions(
				{
					title,
					options: [...sources.map((source) => LABEL[source]), 'Cancel'],
					cancelButtonIndex: sources.length
				},
				(index) => resolve(sources[index] ?? null)
			);
			return;
		}
		NativeAlert.alert(
			title,
			undefined,
			sources.map((source) => ({ text: LABEL[source], onPress: () => resolve(source) })),
			{ cancelable: true, onDismiss: () => resolve(null) }
		);
	});

/** Asks where to get it from, waits for the sheet to close, then opens that picker. */
const pickFrom = async (files: boolean, multiple: boolean, title: string) => {
	const source = await askSource(files, title);
	if (!source) return [];
	await wait(SHEET_CLOSE_MS);
	if (source === 'camera') return takePhoto();
	if (source === 'file') return chooseDocument();
	return choosePhotos(multiple);
};

export const pickPaper = async (): Promise<PickedFile | null> =>
	(await pickFrom(true, false, 'Add a paper'))[0] ?? null;

export const pickPhotos = async (multiple = true): Promise<PickedFile[]> =>
	pickFrom(false, multiple, multiple ? 'Add photos' : 'Add a photo');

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
