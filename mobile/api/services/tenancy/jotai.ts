import { MyTenancy, MyTenancyDetail } from '@/@types/tenancy/type';
import { atom } from 'jotai';

type TenancyAtomProp = {
	loading: boolean;
	error: string;
	list: MyTenancy[];
	selected_id: number | null;
	detail: MyTenancyDetail | null;
};

export const TenancyAtom = atom<TenancyAtomProp>({
	loading: false,
	error: '',
	list: [],
	selected_id: null,
	detail: null
});
