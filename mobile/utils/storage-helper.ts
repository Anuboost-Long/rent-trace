import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const setData = async ({ key, value }: { key: string; value: string }) => {
	await AsyncStorage.setItem(key, value);
};

const getData = async (key: string) => {
	try {
		const response = await AsyncStorage.getItem(key);
		return response ? JSON.parse(response) : null;
	} catch (error) {
		showError(error);
		return null;
	}
};

const removeData = async (key: string) => {
	await AsyncStorage.removeItem(key);
};

const useDeviceVault = Platform.OS !== 'web';

const setSecret = async ({ key, value }: { key: string; value: string }) => {
	if (useDeviceVault) await SecureStore.setItemAsync(key, value);
	else await AsyncStorage.setItem(key, value);
};

const getSecret = async (key: string) => {
	try {
		const response = useDeviceVault
			? await SecureStore.getItemAsync(key)
			: await AsyncStorage.getItem(key);
		return response ? JSON.parse(response) : null;
	} catch (error) {
		showError(error);
		return null;
	}
};

const removeSecret = async (key: string) => {
	if (useDeviceVault) await SecureStore.deleteItemAsync(key);
	else await AsyncStorage.removeItem(key);
};

export const showError = (data: unknown, ...optionalParam: unknown[]) => {
	if (__DEV__) {
		console.error(data, ...optionalParam);
	}
};

export const StorageUtil = {
	getData,
	setData,
	removeData,
	getSecret,
	setSecret,
	removeSecret
};
