import { isException } from '@/api/api-helper';
import { handleCreateProvider } from '@/api/services/landlord/provider-action';
import ProviderForm from '@/components/landlord/provider-form';
import { NavigationHelper } from '@/utils/navigation-helper';

export default function NewProviderScreen() {
	return (
		<ProviderForm
			submitLabel="Add tradesperson"
			onSubmit={async (body) => {
				const result = await handleCreateProvider(body);
				if (isException(result)) return result;
				NavigationHelper.back();
				return null;
			}}
		/>
	);
}
