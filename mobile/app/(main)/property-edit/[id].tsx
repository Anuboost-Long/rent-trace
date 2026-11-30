import { isException } from '@/api/api-helper';
import { handleGetLandlordProperty } from '@/api/services/landlord/action';
import { LandlordPropertyAtom } from '@/api/services/landlord/jotai';
import { handleUpdateProperty } from '@/api/services/landlord/property-action';
import Container from '@/components/common/container';
import PropertyForm from '@/components/landlord/property-form';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';

export default function EditPropertyScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const propertyId = Number(id);
	const { detail } = useAtomValue(LandlordPropertyAtom);
	const property = detail?.id === propertyId ? detail : null;

	useEffect(() => {
		if (!property) void handleGetLandlordProperty(propertyId);
	}, [property, propertyId]);

	if (!property) {
		return (
			<Container edges={['bottom']}>
				<SkeletonBlock height={320} radius={Radius.card} />
			</Container>
		);
	}

	return (
		<PropertyForm
			property={property}
			submitLabel="Save changes"
			onSubmit={async (body) => {
				const result = await handleUpdateProperty(propertyId, body);
				if (result && isException(result)) return result;
				NavigationHelper.back();
				return null;
			}}
		/>
	);
}
