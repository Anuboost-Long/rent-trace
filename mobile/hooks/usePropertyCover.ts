import { PropertyDetail, PropertyFile } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { useEffect, useState } from 'react';

const covers = new Map<number, Promise<PropertyFile | null>>();

const coverOf = (files: PropertyFile[]) => {
	const photos = files.filter((file) => file.kind === 'PHOTO');
	return photos.find((file) => file.is_cover) ?? photos[0] ?? null;
};

const loadCover = (propertyId: number) => {
	const known = covers.get(propertyId);
	if (known) return known;
	const request = ApiService({ url: EndPoints.landlord_property(propertyId) }).then((result) =>
		isException(result) ? null : coverOf((result.data as PropertyDetail).files)
	);
	covers.set(propertyId, request);
	return request;
};

export const forgetPropertyCover = (propertyId: number) => covers.delete(propertyId);

/** The property's cover photo (or its first photo), `null` when it has none, `undefined` while loading. */
export default function usePropertyCover(propertyId: number) {
	const [found, setFound] = useState<{ id: number; file: PropertyFile | null } | null>(null);

	useEffect(() => {
		let current = true;
		void loadCover(propertyId).then((file) => {
			if (current) setFound({ id: propertyId, file });
		});
		return () => {
			current = false;
		};
	}, [propertyId]);

	return found?.id === propertyId ? found.file : undefined;
}

export { coverOf };
