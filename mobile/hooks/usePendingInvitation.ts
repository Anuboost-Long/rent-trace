import { ScreenRoutes } from '@/constants/screen';
import { NavigationHelper } from '@/utils/navigation-helper';
import { PendingInvitation } from '@/utils/pending-invitation';
import { useEffect } from 'react';

import useSession from './useSession';

/** Once someone is signed in, brings back an invitation they opened as a guest. */
export default function usePendingInvitation() {
	const { isAuthenticated, isTenant } = useSession();

	useEffect(() => {
		if (!isAuthenticated || !isTenant) return;
		void PendingInvitation.read().then((token) => {
			if (token)
				NavigationHelper.push({
					pathname: ScreenRoutes.Main.invitation_accept_screen,
					params: { token }
				});
		});
	}, [isAuthenticated, isTenant]);
}
