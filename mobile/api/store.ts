import { createStore } from 'jotai';

export interface GenericAtomProp<T = unknown> {
	loading: boolean;
	data?: T;
	error: string;
}

const store = createStore();
export default store;
