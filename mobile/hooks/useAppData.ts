import { handleGetNotifications } from '@/api/services/notification/action';
import { NotificationAtom } from '@/api/services/notification/jotai';
import { handleGetTenancies } from '@/api/services/tenancy/action';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import { useAtomValue } from 'jotai';

export const refreshAppData = (isTenant: boolean) =>
	Promise.all([isTenant ? handleGetTenancies() : Promise.resolve(), handleGetNotifications()]);

export default function useAppData(isTenant: boolean) {
	const tenancy = useAtomValue(TenancyAtom);
	const notification = useAtomValue(NotificationAtom);

	return {
		tenancy,
		notification,
		refresh: () => refreshAppData(isTenant),
		refreshing: tenancy.loading || notification.loading
	};
}
