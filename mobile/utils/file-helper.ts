import { ApiKey } from '@/api/api-config';
import { PersistAtom } from '@/api/services/persist/jotai';
import store from '@/api/store';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

export type PickedFile = { uri: string; name: string; mimeType: string };

const nameFrom = (uri: string, fallback: string) => uri.split('/').pop()?.split('?')[0] || fallback;

export const pickPaper = async (): Promise<PickedFile | null> => {
	const result = await DocumentPicker.getDocumentAsync({
		type: ['application/pdf', 'image/jpeg', 'image/png'],
		copyToCacheDirectory: true
	});
	if (result.canceled) return null;
	const asset = result.assets[0];
	return {
		uri: asset.uri,
		name: asset.name,
		mimeType: asset.mimeType ?? 'application/pdf'
	};
};

export const pickPhotos = async (multiple = true): Promise<PickedFile[]> => {
	const result = await ImagePicker.launchImageLibraryAsync({
		mediaTypes: ['images'],
		allowsMultipleSelection: multiple,
		quality: 0.85
	});
	if (result.canceled) return [];
	return result.assets.map((asset) => ({
		uri: asset.uri,
		name: asset.fileName ?? nameFrom(asset.uri, 'photo.jpg'),
		mimeType: asset.mimeType ?? 'image/jpeg'
	}));
};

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
