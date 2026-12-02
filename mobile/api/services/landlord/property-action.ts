import { PropertyFile } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { forgetPropertyCover } from '@/hooks/usePropertyCover';
import { PickedFile, buildForm, multipartHeader } from '@/utils/file-helper';

import { handleGetLandlordProperty } from './action';

type Body = Record<string, string | number | boolean | null | undefined>;

const clean = (body: Body) =>
	Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));

const refreshAfter = async (propertyId: number, result: Awaited<ReturnType<typeof ApiService>>) => {
	if (isException(result)) return result;
	forgetPropertyCover(propertyId);
	await handleGetLandlordProperty(propertyId);
	return null;
};

export const handleCreateProperty = async (body: Body) => {
	const result = await ApiService({
		url: EndPoints.landlord_properties,
		method: 'POST',
		data: clean(body)
	});
	return isException(result) ? result : (result.data as { id: number });
};

export const handleUpdateProperty = async (id: number, body: Body) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_property(id),
			method: 'PATCH',
			data: clean(body)
		})
	);

export const handleSetListingStatus = async (id: number, listing_status: string) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_property_listing(id),
			method: 'POST',
			data: { listing_status }
		})
	);

export const handleCreateUnit = async (id: number, body: Body) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_units(id),
			method: 'POST',
			data: clean(body)
		})
	);

export const handleUpdateUnit = async (id: number, unitId: number, body: Body) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_unit(id, unitId),
			method: 'PATCH',
			data: clean(body)
		})
	);

export const handleDeleteUnit = async (id: number, unitId: number) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_unit(id, unitId),
			method: 'DELETE'
		})
	);

export const handleSetOccupancy = async (id: number, unitId: number, occupancy_status: string) =>
	refreshAfter(
		id,
		await ApiService({
			url: EndPoints.landlord_unit_occupancy(id, unitId),
			method: 'POST',
			data: { occupancy_status }
		})
	);

export const handleUploadPropertyFile = async (
	id: number,
	unitId: number | null,
	file: PickedFile,
	kind: 'PHOTO' | 'DOCUMENT',
	caption?: string
) => {
	const data = await buildForm({ kind, caption }, file);
	return refreshAfter(
		id,
		await ApiService({
			url: unitId
				? EndPoints.landlord_unit_files(id, unitId)
				: EndPoints.landlord_property_files(id),
			method: 'POST',
			data,
			header: multipartHeader,
			quiet: true
		})
	);
};

export const handleUpdatePropertyFile = async (id: number, file: PropertyFile, body: Body) =>
	refreshAfter(
		id,
		await ApiService({
			url: file.unit_id
				? EndPoints.landlord_unit_file(id, file.unit_id, file.id)
				: EndPoints.landlord_property_file(id, file.id),
			method: 'PATCH',
			data: clean(body)
		})
	);

export const handleDeletePropertyFile = async (id: number, file: PropertyFile) =>
	refreshAfter(
		id,
		await ApiService({
			url: file.unit_id
				? EndPoints.landlord_unit_file(id, file.unit_id, file.id)
				: EndPoints.landlord_property_file(id, file.id),
			method: 'DELETE'
		})
	);

export const propertyFileUrl = (id: number, file: PropertyFile) =>
	file.unit_id
		? EndPoints.landlord_unit_file_content(id, file.unit_id, file.id)
		: EndPoints.landlord_property_file_content(id, file.id);
