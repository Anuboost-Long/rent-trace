import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { Platform } from 'react-native';

let registeredToken: string | null = null;

export const handleRegisterDevice = async (token: string) => {
	const result = await ApiService({
		url: EndPoints.notification_devices,
		method: 'POST',
		data: { token, platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID' }
	});
	if (!isException(result)) registeredToken = token;
};

/** Stops pushes to this phone for the signed-in person. Call it before signing out. */
export const handleUnregisterDevice = async () => {
	if (!registeredToken) return;
	const token = registeredToken;
	registeredToken = null;
	await ApiService({ url: EndPoints.notification_devices, method: 'DELETE', data: { token } });
};
