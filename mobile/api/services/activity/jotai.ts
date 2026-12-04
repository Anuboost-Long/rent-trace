import { atom } from 'jotai';

type ActivityAtomProp = { calls: number };

export const ActivityAtom = atom<ActivityAtomProp>({ calls: 0 });
