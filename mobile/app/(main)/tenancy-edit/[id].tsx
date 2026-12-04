import { isException } from '@/api/api-helper';
import { LandlordTenancyAtom } from '@/api/services/landlord/jotai';
import {
	handleGetLandlordTenancy,
	handleUpdateTenancy
} from '@/api/services/landlord/tenancy-action';
import Container from '@/components/common/container';
import TenancyForm from '@/components/landlord/tenancy-form';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import { useEffect } from 'react';

export default function EditTenancyScreen() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const tenancyId = Number(id);
	const { detail } = useAtomValue(LandlordTenancyAtom);
	const tenancy = detail?.id === tenancyId ? detail : null;

	useEffect(() => {
		if (!tenancy) void handleGetLandlordTenancy(tenancyId);
	}, [tenancy, tenancyId]);

	if (!tenancy) {
		return (
			<Container edges={['bottom']}>
				<SkeletonBlock height={320} radius={Radius.card} />
			</Container>
		);
	}

	return (
		<TenancyForm
			tenancy={tenancy}
			submitLabel="Save changes"
			onSubmit={async (body) => {
				const result = await handleUpdateTenancy(tenancyId, body);
				if (result && isException(result)) return result;
				NavigationHelper.back();
				return null;
			}}
		/>
	);
}
