import { Invitation, MyTenancy, MyTenancyDetail } from '@/@types/tenancy/type';
import { atom } from 'jotai';

type TenancyAtomProp = {
	loading: boolean;
	/** True once the list has been fetched at least once, so a link can tell "not loaded" from "not yours". */
	loaded: boolean;
	error: string;
	list: MyTenancy[];
	invitations: Invitation[];
	selected_id: number | null;
	detail: MyTenancyDetail | null;
};

export const TenancyAtom = atom<TenancyAtomProp>({
	loading: false,
	loaded: false,
	error: '',
	list: [],
	invitations: [],
	selected_id: null,
	detail: null
});
