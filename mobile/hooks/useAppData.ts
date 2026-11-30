import { handleAuthRefreshProfile } from '@/api/services/auth/action';
import { handleGetNotifications } from '@/api/services/notification/action';
import { NotificationAtom } from '@/api/services/notification/jotai';
import { handleGetInvitations, handleGetTenancies } from '@/api/services/tenancy/action';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import { useAtomValue } from 'jotai';

export const refreshAppData = (isTenant: boolean) =>
	Promise.all([
		isTenant ? handleGetTenancies() : Promise.resolve(),
		isTenant ? handleGetInvitations() : Promise.resolve(),
		handleGetNotifications(),
		handleAuthRefreshProfile()
	]);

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
