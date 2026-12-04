import LandlordHome from '@/components/home/landlord-home';
import TenantHome from '@/components/home/tenant-home';
import useSession from '@/hooks/useSession';

export default function HomeScreen() {
	const { isLandlord } = useSession();
	return isLandlord ? <LandlordHome /> : <TenantHome />;
}
