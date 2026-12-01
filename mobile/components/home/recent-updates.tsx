import { NotificationAtom } from '@/api/services/notification/jotai';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import { ScreenRoutes } from '@/constants/screen';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { BellIcon } from 'phosphor-react-native';
import { View } from 'react-native';

export default function RecentUpdates() {
	const { items } = useAtomValue(NotificationAtom);
	if (items.length === 0) return null;

	return (
		<View style={{ gap: 12 }}>
			<SectionTitle
				title="Recent updates"
				actionLabel="See all"
				onAction={() => NavigationHelper.push({ pathname: ScreenRoutes.Main.notifications_screen })}
			/>
			<ListGroup>
				{items.slice(0, 3).map((item) => (
					<ListRow
						key={item.id}
						icon={BellIcon}
						title={item.title}
						subtitle={`${item.body}\n${TimeHelper.formatDate(item.created_at)}`}
						unread={item.read_at === null}
					/>
				))}
			</ListGroup>
		</View>
	);
}
