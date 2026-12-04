import {
	handleMarkAllNotificationsRead,
	handleMarkNotificationRead
} from '@/api/services/notification/action';
import LoginGate from '@/components/app/login-gate';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import NotificationRow from '@/components/common/notification-row';
import SectionTitle from '@/components/common/section-title';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import {
	landlordNotificationRoute,
	tenantNotificationRoute
} from '@/constants/resources/notification-resource';
import { ThemeColors } from '@/core/theme/theme-types';
import useAppData from '@/hooks/useAppData';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { Bell } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

const GROUPS = ['Today', 'This week', 'Earlier'];

const shortWhen = (createdAt: string, group: string) => {
	if (group === 'Today') return TimeHelper.formatTime(createdAt);
	if (group === 'This week')
		return new Date(createdAt).toLocaleDateString(undefined, {
			weekday: 'short'
		});
	return TimeHelper.formatDate(createdAt);
};

export default function NotificationsScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const [unreadOnly, setUnreadOnly] = useState(false);
	const { isAuthenticated, isTenant } = useSession();
	const { notification, refresh, refreshing } = useAppData(isTenant);
	const firstLoad = notification.loading && notification.items.length === 0;

	if (!isAuthenticated) {
		return (
			<Container>
				<LoginGate
					title="Log in to see your notifications"
					message="Updates about your tenancy, repairs and papers show up here."
					icon={Bell}
				/>
			</Container>
		);
	}

	const grouped = GROUPS.map((group) => ({
		group,
		items: notification.items.filter(
			(item) =>
				TimeHelper.dayGroup(item.created_at) === group && (!unreadOnly || item.read_at === null)
		)
	})).filter(({ items }) => items.length > 0);

	return (
		<Container edges={['bottom']} onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			{notification.error ? (
				<Banner title={notification.error} actionLabel="Try again" onAction={refresh} />
			) : null}
			{firstLoad ? (
				<View style={stackStyle.stack}>
					<SkeletonBlock height={88} radius={Radius.card} />
					<SkeletonBlock height={88} radius={Radius.card} />
				</View>
			) : null}
			{!firstLoad && notification.items.length === 0 && !notification.error ? (
				<EmptyState
					icon={Bell}
					title="No notifications yet"
					message="Updates about your tenancy, repairs and papers show up here."
				/>
			) : null}

			{notification.items.length > 0 ? (
				<View style={themeStyle.filters}>
					<Chip label="All" selected={!unreadOnly} onPress={() => setUnreadOnly(false)} />
					<Chip
						label={notification.unread > 0 ? `Unread (${notification.unread})` : 'Unread'}
						selected={unreadOnly}
						onPress={() => setUnreadOnly(true)}
					/>
				</View>
			) : null}
			{unreadOnly && grouped.length === 0 && notification.items.length > 0 ? (
				<EmptyState icon={Bell} title="You're all caught up" message="Nothing unread right now." />
			) : null}

			{grouped.map(({ group, items }, index) => (
				<View key={group} style={themeStyle.group}>
					<SectionTitle
						title={group}
						actionLabel={index === 0 && notification.unread > 0 ? 'Mark all read' : undefined}
						onAction={handleMarkAllNotificationsRead}
					/>
					<View style={themeStyle.card}>
						{items.map((item, position) => (
							<View key={item.id}>
								{position > 0 ? <View style={themeStyle.divider} /> : null}
								<NotificationRow
									kind={item.kind}
									title={item.title}
									body={item.body}
									when={shortWhen(item.created_at, group)}
									unread={item.read_at === null}
									onPress={async () => {
										await handleMarkNotificationRead(item.id);
										const route = isTenant
											? tenantNotificationRoute(item.kind, item.subject_id)
											: landlordNotificationRoute(item.kind, item.subject_id);
										if (route) NavigationHelper.push({ pathname: route });
									}}
								/>
							</View>
						))}
					</View>
				</View>
			))}
		</Container>
	);
}

const stackStyle = StyleSheet.create({ stack: { gap: 12 } });

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		filters: { flexDirection: 'row', gap: 8 },
		group: { gap: 8 },
		card: {
			borderRadius: Radius.card,
			overflow: 'hidden',
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		divider: {
			height: StyleSheet.hairlineWidth,
			marginLeft: 70,
			backgroundColor: color.Border
		}
	});
