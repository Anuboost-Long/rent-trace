import { isException } from '@/api/api-helper';
import { handleCreateProperty } from '@/api/services/landlord/property-action';
import PropertyForm from '@/components/landlord/property-form';
import { ScreenRoutes } from '@/constants/screen';
import { NavigationHelper } from '@/utils/navigation-helper';

export default function NewPropertyScreen() {
	return (
		<PropertyForm
			submitLabel="Create property"
			onSubmit={async (body) => {
				const result = await handleCreateProperty(body);
				if (isException(result)) return result;
				NavigationHelper.replace({
					pathname: ScreenRoutes.Main.property(result.id)
				});
				return null;
			}}
		/>
	);
}
