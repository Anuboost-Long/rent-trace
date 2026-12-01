import {
	handleGetNotifications,
	handleMarkNotificationRead
} from '@/api/services/notification/action';
import { handleRegisterDevice } from '@/api/services/notification/device-action';
import {
	landlordNotificationRoute,
	tenantNotificationRoute
} from '@/constants/resources/notification-resource';
import { NavigationHelper } from '@/utils/navigation-helper';
import { readPushToken } from '@/utils/push-token';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import useSession from './useSession';

if (Platform.OS !== 'web') {
	Notifications.setNotificationHandler({
		handleNotification: async () => ({
			shouldShowBanner: true,
			shouldShowList: true,
			shouldPlaySound: true,
			shouldSetBadge: false
		})
	});
}

type PushData = { notification_id?: number; kind?: string; subject_id?: number | null };

/**
 * Registers this phone for pushes once someone is signed in, refreshes the bell when one arrives
 * in the app, and opens the screen a tapped push is about.
 */
export default function usePushNotifications() {
	const { isAuthenticated, isTenant } = useSession();
	const tapped = Notifications.useLastNotificationResponse();

	useEffect(() => {
		if (!isAuthenticated) return;
		void readPushToken().then((token) => {
			if (token) void handleRegisterDevice(token);
		});
	}, [isAuthenticated]);

	useEffect(() => {
		if (!isAuthenticated || Platform.OS === 'web') return;
		const subscription = Notifications.addNotificationReceivedListener(() => {
			void handleGetNotifications();
		});
		return () => subscription.remove();
	}, [isAuthenticated]);

	useEffect(() => {
		if (!isAuthenticated || !tapped) return;
		if (tapped.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return;
		const data = tapped.notification.request.content.data as PushData;
		if (data.notification_id) void handleMarkNotificationRead(data.notification_id);
		const route = isTenant
			? tenantNotificationRoute(data.kind ?? '', data.subject_id ?? null)
			: landlordNotificationRoute(data.kind ?? '', data.subject_id ?? null);
		if (route) NavigationHelper.push({ pathname: route });
	}, [tapped, isAuthenticated, isTenant]);
}
