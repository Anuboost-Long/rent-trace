import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { PickedFile, buildForm, multipartHeader } from '@/utils/file-helper';

import { handleGetTenancyExtras } from './extra-action';

export type PaperFields = {
	document_type?: string;
	title: string;
	description?: string;
	document_date?: string;
	maintenance_issue_id?: string;
};

const upload = (url: string, fields: Record<string, string | undefined>, file: PickedFile) =>
	buildForm(fields, file).then((data) =>
		ApiService({ url, method: 'POST', data, header: multipartHeader })
	);

const afterUpload = async (tenancyId: number, result: Awaited<ReturnType<typeof ApiService>>) => {
	if (isException(result)) return result;
	await handleGetTenancyExtras(tenancyId, true);
	return null;
};

export const handleUploadPaper = async (tenancyId: number, fields: PaperFields, file: PickedFile) =>
	afterUpload(tenancyId, await upload(EndPoints.tenancy_documents(tenancyId), { ...fields }, file));

export const handleAddPaperVersion = async (
	tenancyId: number,
	documentId: number,
	fields: PaperFields,
	file: PickedFile
) =>
	afterUpload(
		tenancyId,
		await upload(EndPoints.paper_versions(tenancyId, documentId), { ...fields }, file)
	);

export const handleEscalatePaper = async (tenancyId: number, versionId: number, reason: string) =>
	afterUpload(
		tenancyId,
		await ApiService({
			url: EndPoints.paper_escalate(tenancyId, versionId),
			method: 'POST',
			data: { reason }
		})
	);

export const addPhotos = async (url: string, photos: PickedFile[]) => {
	for (const photo of photos) {
		const result = await upload(url, {}, photo);
		if (isException(result)) return result;
	}
	return null;
};

export type IssueBody = {
	tenancy_id: number;
	title: string;
	description: string;
	priority: string;
	category_code?: string;
};

export const handleReportIssue = async (body: IssueBody, photos: PickedFile[]) => {
	const created = await ApiService({
		url: EndPoints.maintenance_list,
		method: 'POST',
		data: body
	});
	if (isException(created)) return created;
	return addPhotos(EndPoints.maintenance_photos(created.data.id), photos);
};

export const handleGetIssueCategories = async () => {
	const result = await ApiService({ url: EndPoints.maintenance_categories });
	return isException(result) ? [] : (result.data as { code: string; name: string }[]);
};

export type EvidenceBody = {
	title: string;
	description?: string;
	observed_at: string;
};

export const handleSubmitEvidence = async (
	tenancyId: number,
	body: EvidenceBody,
	photos: PickedFile[]
) => {
	const created = await ApiService({
		url: EndPoints.tenancy_evidence(tenancyId),
		method: 'POST',
		data: body
	});
	if (isException(created)) return created;
	const failure = await addPhotos(EndPoints.evidence_photos(tenancyId, created.data.id), photos);
	await handleGetTenancyExtras(tenancyId, true);
	return failure;
};
