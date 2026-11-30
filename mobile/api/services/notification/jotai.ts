import { AppNotification } from '@/@types/notification/type';
import { atom } from 'jotai';

type NotificationAtomProp = {
	loading: boolean;
	error: string;
	items: AppNotification[];
	unread: number;
};

export const NotificationAtom = atom<NotificationAtomProp>({
	loading: false,
	error: '',
	items: [],
	unread: 0
});
