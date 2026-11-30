import store from '@/api/store';

import { ActivityAtom } from './jotai';

export const handleActivityStart = () =>
	store.set(ActivityAtom, ({ calls }) => ({ calls: calls + 1 }));

export const handleActivityEnd = () =>
	store.set(ActivityAtom, ({ calls }) => ({ calls: Math.max(0, calls - 1) }));
