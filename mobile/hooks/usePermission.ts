import { PermissionCode, hasPermission } from '@/constants/permissions';

import useSession from './useSession';

/** `can(code)` is true when the signed-in person holds the permission the server checks for that action. */
export default function usePermission() {
	const { profile } = useSession();
	return { can: (code: PermissionCode) => hasPermission(profile?.permissions, code) };
}
