import { NotificationPage } from '@/@types/notification/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { NotificationAtom } from './jotai';

export const handleGetNotifications = async () => {
	store.set(NotificationAtom, (prev) => ({ ...prev, loading: true, error: '' }));
	const [list, count] = await Promise.all([
		ApiService({ url: EndPoints.notification_list }),
		ApiService({ url: EndPoints.notification_unread_count })
	]);
	if (isException(list)) {
		store.set(NotificationAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(list).title
		}));
		return;
	}
	const page: NotificationPage = list.data;
	store.set(NotificationAtom, (prev) => ({
		...prev,
		loading: false,
		items: page.results,
		unread: isException(count) ? prev.unread : (count.data.unread as number)
	}));
};

export const handleMarkNotificationRead = async (id: number) => {
	const target = store.get(NotificationAtom).items.find((item) => item.id === id);
	if (!target || target.read_at) return;
	const result = await ApiService({ url: EndPoints.notification_read(id), method: 'POST' });
	if (isException(result)) return;
	store.set(NotificationAtom, (prev) => ({
		...prev,
		items: prev.items.map((item) =>
			item.id === id ? { ...item, read_at: new Date().toISOString() } : item
		),
		unread: Math.max(0, prev.unread - 1)
	}));
};

export const handleMarkAllNotificationsRead = async () => {
	const result = await ApiService({ url: EndPoints.notification_read_all, method: 'POST' });
	if (isException(result)) return;
	const now = new Date().toISOString();
	store.set(NotificationAtom, (prev) => ({
		...prev,
		items: prev.items.map((item) => ({ ...item, read_at: item.read_at ?? now })),
		unread: 0
	}));
};
