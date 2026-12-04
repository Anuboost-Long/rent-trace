import { StorageKeys } from '@/constants/storage-keys';

import { StorageUtil } from './storage-helper';

/** An invitation link opened before the person had an account, kept until they are signed in. */
export const PendingInvitation = {
	save: (token: string) =>
		StorageUtil.setData({ key: StorageKeys.pendingInvitation, value: JSON.stringify(token) }),
	read: (): Promise<string | null> => StorageUtil.getData(StorageKeys.pendingInvitation),
	clear: () => StorageUtil.removeData(StorageKeys.pendingInvitation)
};
