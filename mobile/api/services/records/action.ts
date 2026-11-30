import { MaintenanceIssue, Paper } from '@/@types/records/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import store from '@/api/store';
import { ErrorMessage } from '@/utils/error-message-helper';

import { RecordsAtom } from './jotai';

const rowsOf = <T>(data: T[] | { results?: T[] }): T[] =>
	Array.isArray(data) ? data : (data.results ?? []);

export const handleGetRecords = async (tenancyId: number | null) => {
	store.set(RecordsAtom, (prev) => ({ ...prev, loading: true, error: '' }));
	const [issues, papers] = await Promise.all([
		ApiService({ url: EndPoints.maintenance_list }),
		tenancyId ? ApiService({ url: EndPoints.tenancy_documents(tenancyId) }) : null
	]);
	if (isException(issues)) {
		store.set(RecordsAtom, (prev) => ({
			...prev,
			loading: false,
			error: ErrorMessage(issues).title
		}));
		return;
	}
	store.set(RecordsAtom, {
		maintenance: rowsOf<MaintenanceIssue>(issues.data),
		papers: papers && !isException(papers) ? rowsOf<Paper>(papers.data) : [],
		loading: false,
		error: papers && isException(papers) ? ErrorMessage(papers).title : ''
	});
};

export const handleClearRecords = () =>
	store.set(RecordsAtom, {
		maintenance: [],
		papers: [],
		loading: false,
		error: ''
	});
