import { MyTenancy, MyTenancyDetail } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { TenancyAtom } from './jotai';

const CURRENT_FIRST = (a: MyTenancy, b: MyTenancy) => Number(b.is_current) - Number(a.is_current);

export const handleGetTenancyDetail = async (id: number) => {
	const result = await ApiService({ url: EndPoints.tenancy_detail(id) });
	if (isException(result)) {
		store.set(TenancyAtom, (prev) => ({ ...prev, error: ErrorMessage(result).title }));
		return;
	}
	const detail: MyTenancyDetail = result.data;
	store.set(TenancyAtom, (prev) => ({ ...prev, detail, error: '' }));
};

export const handleGetTenancies = async () => {
	store.set(TenancyAtom, (prev) => ({ ...prev, loading: true, error: '' }));
	const result = await ApiService({ url: EndPoints.tenancy_list });
	if (isException(result)) {
		store.set(TenancyAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(result).title
		}));
		return;
	}

	const list = [...(result.data as MyTenancy[])].sort(CURRENT_FIRST);
	const { selected_id } = store.get(TenancyAtom);
	const selected = list.find((item) => item.id === selected_id) ?? list[0] ?? null;
	store.set(TenancyAtom, (prev) => ({
		...prev,
		list,
		loading: false,
		selected_id: selected?.id ?? null
	}));
	if (selected) await handleGetTenancyDetail(selected.id);
};

export const handleSelectTenancy = async (id: number) => {
	store.set(TenancyAtom, (prev) => ({ ...prev, selected_id: id, detail: null }));
	await handleGetTenancyDetail(id);
};
