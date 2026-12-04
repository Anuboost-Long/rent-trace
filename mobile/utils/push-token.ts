import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const projectId = (): string | undefined => Constants.expoConfig?.extra?.eas?.projectId;

/**
 * Asks for permission and returns this phone's Expo push token, or null when it cannot have one: a
 * simulator, the web, Expo Go, a build without an EAS project id, or a person who said no.
 */
export const readPushToken = async (): Promise<string | null> => {
	if (Platform.OS === 'web' || !Device.isDevice || !projectId()) return null;
	try {
		if (Platform.OS === 'android') {
			await Notifications.setNotificationChannelAsync('default', {
				name: 'Updates',
				importance: Notifications.AndroidImportance.DEFAULT
			});
		}
		const current = await Notifications.getPermissionsAsync();
		const granted = current.granted || (await Notifications.requestPermissionsAsync()).granted;
		if (!granted) return null;
		return (await Notifications.getExpoPushTokenAsync({ projectId: projectId() })).data;
	} catch {
		return null;
	}
};
