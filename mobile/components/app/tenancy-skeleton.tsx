import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { View } from 'react-native';

export default function TenancySkeleton() {
	return (
		<View style={{ gap: 12 }}>
			<SkeletonBlock height={210} radius={16} />
			<SkeletonBlock height={64} radius={16} />
			<SkeletonBlock height={64} radius={16} />
		</View>
	);
}
