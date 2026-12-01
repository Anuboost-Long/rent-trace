import { PermissionCode } from '@/constants/permissions';
import usePermission from '@/hooks/usePermission';
import { ReactNode } from 'react';

/** Shows its children only to people who hold the permission, like the web app's Can. */
export default function Can({
	permission,
	children
}: Readonly<{ permission: PermissionCode; children: ReactNode }>) {
	const { can } = usePermission();
	return can(permission) ? children : null;
}
