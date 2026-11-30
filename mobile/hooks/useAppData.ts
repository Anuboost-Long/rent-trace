import { handleGetNotifications } from '@/api/services/notification/action';
import { NotificationAtom } from '@/api/services/notification/jotai';
import { handleGetTenancies } from '@/api/services/tenancy/action';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import { useAtomValue } from 'jotai';

export const refreshAppData = () => Promise.all([handleGetTenancies(), handleGetNotifications()]);

export default function useAppData() {
	const tenancy = useAtomValue(TenancyAtom);
	const notification = useAtomValue(NotificationAtom);

	return {
		tenancy,
		notification,
		refresh: refreshAppData,
		refreshing: tenancy.loading || notification.loading
	};
}
