import store from '@/api/store';
import { StorageKeys } from '@/constants/storage-keys';
import { StorageUtil } from '@/utils/storage-helper';

import { PersistAtom, PersistProp } from './jotai';

type Settings = Pick<PersistProp, 'theme' | 'profile' | 'notifications_enabled'>;
type Tokens = { token: string; refresh_token: string };

export const handleGetPersistStorage = async () => {
	const settings: Partial<Settings> | null = await StorageUtil.getData(StorageKeys.persist);
	const tokens: Tokens | null = await StorageUtil.getSecret(StorageKeys.tokens);

	store.set(PersistAtom, (prev) => ({
		...prev,
		...settings,
		token: tokens?.token ?? null,
		refresh_token: tokens?.refresh_token ?? null,
		isAuthenticated: tokens !== null,
		loaded: true
	}));
};

export const handleSetPersistStorage = async (settings: Partial<Settings>) => {
	const { theme, profile, notifications_enabled } = { ...store.get(PersistAtom), ...settings };
	store.set(PersistAtom, (prev) => ({ ...prev, ...settings }));
	await StorageUtil.setData({
		key: StorageKeys.persist,
		value: JSON.stringify({ theme, profile, notifications_enabled })
	});
};

export const handleSetTokens = async (tokens: Tokens) => {
	await StorageUtil.setSecret({ key: StorageKeys.tokens, value: JSON.stringify(tokens) });
	store.set(PersistAtom, (prev) => ({ ...prev, ...tokens, isAuthenticated: true }));
};

export const handleClearPersistStorage = async () => {
	await StorageUtil.removeSecret(StorageKeys.tokens);
	store.set(PersistAtom, (prev) => ({
		...prev,
		token: null,
		refresh_token: null,
		profile: null,
		isAuthenticated: false
	}));
	await handleSetPersistStorage({ profile: null });
};
