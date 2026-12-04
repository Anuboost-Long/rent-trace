import { MaintenanceIssue, Paper } from '@/@types/records/type';
import { atom } from 'jotai';

type RecordsAtomProp = {
	maintenance: MaintenanceIssue[];
	papers: Paper[];
	loading: boolean;
	error: string;
};

export const RecordsAtom = atom<RecordsAtomProp>({
	maintenance: [],
	papers: [],
	loading: false,
	error: ''
});
