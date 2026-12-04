import { IssueDetail } from '@/@types/records/type';
import { atom } from 'jotai';

type IssueAtomProp = {
	detail: IssueDetail | null;
	missing: boolean;
	error: string;
};

export const IssueAtom = atom<IssueAtomProp>({
	detail: null,
	missing: false,
	error: ''
});
