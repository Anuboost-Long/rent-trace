import { Provider } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import {
	handleDeleteProvider,
	handleGetProvider,
	handleUpdateProvider
} from '@/api/services/landlord/provider-action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import ProviderForm from '@/components/landlord/provider-form';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import usePermission from '@/hooks/usePermission';
import { ErrorMessage } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

export default function ProviderScreen() {
	const mayManage = usePermission().can(Permission.ProviderManage);
	const { id } = useLocalSearchParams<{ id: string }>();
	const providerId = Number(id);
	const [provider, setProvider] = useState<Provider | null>(null);
	const [error, setError] = useState('');

	useEffect(() => {
		void handleGetProvider(providerId).then((result) => {
			if (isException(result)) setError(ErrorMessage(result).title);
			else setProvider(result);
		});
	}, [providerId]);

	if (!provider) {
		return (
			<Container edges={['bottom']}>
				{error ? <Banner title={error} /> : <SkeletonBlock height={320} radius={Radius.card} />}
			</Container>
		);
	}

	return (
		<ProviderForm
			provider={provider}
			submitLabel="Save changes"
			onSubmit={async (body) => {
				const result = await handleUpdateProvider(providerId, body);
				if (result && isException(result)) return result;
				NavigationHelper.back();
				return null;
			}}
			footerExtra={
				mayManage ? (
					<Button
						label="Remove tradesperson"
						variant="danger"
						onPress={() =>
							Confirm.show({
								title: `Remove ${provider.business_name}?`,
								message: 'They are taken off every property and repair list.',
								confirmLabel: 'Remove',
								tone: 'danger',
								onConfirm: async () => {
									const result = await handleDeleteProvider(providerId);
									if (result && isException(result)) setError(ErrorMessage(result).title);
									else NavigationHelper.back();
								}
							})
						}
					/>
				) : undefined
			}
		/>
	);
}
