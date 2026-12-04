import store from '@/api/store';
import { atom } from 'jotai';

/** How many bottom sheets are open, so something shown above everything can wait for them. */
export const OpenSheetsAtom = atom(0);

export const registerOpenSheet = () => {
	store.set(OpenSheetsAtom, (count) => count + 1);
	return () => store.set(OpenSheetsAtom, (count) => Math.max(0, count - 1));
};
