import { User } from '@/@types/auth/type';
import { atom } from 'jotai';

export type ThemeChoice = 'system' | 'light' | 'dark';

export type PersistProp = {
	loaded: boolean;
	isAuthenticated: boolean;
	token: string | null;
	refresh_token: string | null;
	profile: User | null;
	theme: ThemeChoice;
};

export const PersistAtom = atom<PersistProp>({
	loaded: false,
	isAuthenticated: false,
	token: null,
	refresh_token: null,
	profile: null,
	theme: 'system'
});
