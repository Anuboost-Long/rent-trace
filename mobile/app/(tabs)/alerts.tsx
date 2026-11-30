import { AppNotification } from '@/@types/notification/type';
import {
	handleMarkAllNotificationsRead,
	handleMarkNotificationRead
} from '@/api/services/notification/action';
import NotificationRow from '@/components/app/notification-row';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ErrorBanner from '@/components/common/error-banner';
import ListGroup from '@/components/common/list-group';
import SectionTitle from '@/components/common/section-title';
import TabHeader from '@/components/header/tab-header';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import useAppData from '@/hooks/useAppData';
import { TimeHelper } from '@/utils/time-helper';
import { Fragment } from 'react';
import { View } from 'react-native';

const GROUPS = ['Today', 'This week', 'Earlier'];

export default function AlertsScreen() {
	const { notification, refresh, refreshing } = useAppData();
	const firstLoad = notification.loading && notification.items.length === 0;

	const grouped = GROUPS.map((group) => ({
		group,
		items: notification.items.filter(
			(item: AppNotification) => TimeHelper.dayGroup(item.created_at) === group
		)
	})).filter(({ items }) => items.length > 0);

	return (
		<Container onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			<TabHeader title="Alerts" />

			{notification.error ? <ErrorBanner title={notification.error} onRetry={refresh} /> : null}

			{firstLoad ? (
				<View style={{ gap: 12 }}>
					<SkeletonBlock height={88} radius={16} />
					<SkeletonBlock height={88} radius={16} />
				</View>
			) : null}

			{!firstLoad && notification.items.length === 0 && !notification.error ? (
				<EmptyState
					title="No alerts yet"
					message="Updates about your tenancy, repairs and papers show up here."
				/>
			) : null}

			{grouped.map(({ group, items }, index) => (
				<Fragment key={group}>
					<View>
						<SectionTitle
							title={group}
							actionLabel={index === 0 && notification.unread > 0 ? 'Mark all read' : undefined}
							onAction={handleMarkAllNotificationsRead}
						/>
						<ListGroup>
							{items.map((item) => (
								<NotificationRow
									key={item.id}
									notification={item}
									onPress={() => handleMarkNotificationRead(item.id)}
								/>
							))}
						</ListGroup>
					</View>
				</Fragment>
			))}
		</Container>
	);
}
