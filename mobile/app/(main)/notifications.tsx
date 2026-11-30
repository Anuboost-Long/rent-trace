import {
  handleMarkAllNotificationsRead,
  handleMarkNotificationRead,
} from "@/api/services/notification/action";
import LoginGate from "@/components/app/login-gate";
import Banner from "@/components/common/banner";
import Container from "@/components/common/container";
import EmptyState from "@/components/common/empty-state";
import ListGroup from "@/components/common/list-group";
import ListRow from "@/components/common/list-row";
import SectionTitle from "@/components/common/section-title";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import {
  landlordNotificationRoute,
  tenantNotificationRoute,
} from "@/constants/resources/notification-resource";
import useAppData from "@/hooks/useAppData";
import useSession from "@/hooks/useSession";
import { NavigationHelper } from "@/utils/navigation-helper";
import { TimeHelper } from "@/utils/time-helper";
import { Bell } from "phosphor-react-native";
import { StyleSheet, View } from "react-native";

const GROUPS = ["Today", "This week", "Earlier"];

export default function NotificationsScreen() {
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
      (item) => TimeHelper.dayGroup(item.created_at) === group,
    ),
  })).filter(({ items }) => items.length > 0);

  return (
    <Container
      edges={["bottom"]}
      onRefresh={refresh}
      refreshing={refreshing && !firstLoad}
    >
      {notification.error ? (
        <Banner
          title={notification.error}
          actionLabel="Try again"
          onAction={refresh}
        />
      ) : null}
      {firstLoad ? (
        <View style={styles.stack}>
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

      {grouped.map(({ group, items }, index) => (
        <View key={group}>
          <SectionTitle
            title={group}
            actionLabel={
              index === 0 && notification.unread > 0
                ? "Mark all read"
                : undefined
            }
            onAction={handleMarkAllNotificationsRead}
          />
          <ListGroup>
            {items.map((item) => (
              <ListRow
                key={item.id}
                title={item.title}
                subtitle={[
                  item.body,
                  `${TimeHelper.formatDate(item.created_at)}, ${TimeHelper.formatTime(item.created_at)}`,
                ]
                  .filter(Boolean)
                  .join("\n")}
                unread={item.read_at === null}
                onPress={async () => {
                  await handleMarkNotificationRead(item.id);
                  const route = isTenant
                    ? tenantNotificationRoute(item.kind, item.subject_id)
                    : landlordNotificationRoute(item.kind, item.subject_id);
                  if (route) NavigationHelper.push({ pathname: route });
                }}
              />
            ))}
          </ListGroup>
        </View>
      ))}
    </Container>
  );
}

const styles = StyleSheet.create({ stack: { gap: 12 } });
