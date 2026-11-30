import { Paper } from '@/@types/records/type';
import { ChangeRequest, ReportedCondition, Tradesperson } from '@/@types/tenancy/type';
import { atom } from 'jotai';

type TenancyExtraAtomProp = {
	tenancy_id: number | null;
	loading: boolean;
	providers: Tradesperson[];
	papers: Paper[];
	reported: ReportedCondition[];
	requests: ChangeRequest[];
};

export const TenancyExtraAtom = atom<TenancyExtraAtomProp>({
	tenancy_id: null,
	loading: false,
	providers: [],
	papers: [],
	reported: [],
	requests: []
});
