import { PersistAtom } from '@/api/services/persist/jotai';
import { useAtomValue } from 'jotai';

export default function useSession() {
	const { isAuthenticated, profile } = useAtomValue(PersistAtom);
	const roles = profile?.roles ?? [];
	return {
		isAuthenticated,
		profile,
		isTenant: isAuthenticated && roles.includes('TENANT'),
		isLandlord: isAuthenticated && roles.includes('LANDLORD')
	};
}
