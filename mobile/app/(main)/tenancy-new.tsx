import { isException } from '@/api/api-helper';
import { handleCreateTenancy } from '@/api/services/landlord/tenancy-action';
import TenancyForm from '@/components/landlord/tenancy-form';
import { ScreenRoutes } from '@/constants/screen';
import { NavigationHelper } from '@/utils/navigation-helper';

export default function NewTenancyScreen() {
	return (
		<TenancyForm
			submitLabel="Create tenancy"
			onSubmit={async (body) => {
				const result = await handleCreateTenancy(body);
				if (isException(result)) return result;
				NavigationHelper.replace({
					pathname: ScreenRoutes.Main.landlord_tenancy(result.id)
				});
				return null;
			}}
		/>
	);
}
