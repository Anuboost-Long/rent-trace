import { Paper } from '@/@types/records/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { PaperFields } from '@/api/services/tenancy/file-action';
import { PickedFile, buildForm, multipartHeader } from '@/utils/file-helper';

export const handleGetUnitPapers = async (unitId: number) => {
	const result = await ApiService({
		url: EndPoints.landlord_documents,
		params: { unit_id: unitId }
	});
	if (isException(result)) return [];
	const data = result.data;
	return (Array.isArray(data) ? data : (data?.results ?? [])) as Paper[];
};

export const handlePublishPaper = async (
	unitId: number,
	tenancyId: number,
	fields: PaperFields,
	file: PickedFile
) => {
	const data = await buildForm({ ...fields, unit_id: unitId, tenancy_id: tenancyId }, file);
	const result = await ApiService({
		url: EndPoints.landlord_documents,
		method: 'POST',
		data,
		header: multipartHeader
	});
	return isException(result) ? result : null;
};

export const handleAddLandlordVersion = async (
	documentId: number,
	fields: PaperFields,
	file: PickedFile
) => {
	const data = await buildForm({ ...fields }, file);
	const result = await ApiService({
		url: EndPoints.landlord_document_versions(documentId),
		method: 'POST',
		data,
		header: multipartHeader
	});
	return isException(result) ? result : null;
};

export const handleAnswerAdminAboutLandlordPaper = async (
	documentId: number,
	versionId: number,
	message: string
) => {
	const result = await ApiService({
		url: EndPoints.landlord_document_answer_admin(documentId, versionId),
		method: 'POST',
		data: { message }
	});
	return isException(result) ? result : null;
};

export const handleEscalateLandlordPaper = async (
	documentId: number,
	versionId: number,
	reason: string
) => {
	const result = await ApiService({
		url: EndPoints.landlord_document_escalate(documentId, versionId),
		method: 'POST',
		data: { reason }
	});
	return isException(result) ? result : null;
};
