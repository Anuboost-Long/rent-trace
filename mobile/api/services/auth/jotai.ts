import { atom } from 'jotai';

type AuthAtomProp = {
	reset_email: string | null;
};

export const AuthAtom = atom<AuthAtomProp>({
	reset_email: null
});
