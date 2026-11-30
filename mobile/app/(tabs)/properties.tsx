import {
  handleGetLandlordOverview,
  handleGetLandlordProperties,
} from "@/api/services/landlord/action";
import { RecordsAtom } from "@/api/services/records/jotai";
import { handleGetRecords } from "@/api/services/records/action";
import {
  LandlordOverviewAtom,
  LandlordPropertiesAtom,
} from "@/api/services/landlord/jotai";
import { hasMore } from "@/api/services/landlord/paged";
import Button from "@/components/button/button";
import Banner from "@/components/common/banner";
import Chip from "@/components/common/chip";
import Container from "@/components/common/container";
import EmptyState from "@/components/common/empty-state";
import FadingScroll from "@/components/common/fading-scroll";
import ListGroup from "@/components/common/list-group";
import ListRow from "@/components/common/list-row";
import SectionTitle from "@/components/common/section-title";
import SearchInput from "@/components/input/search-input";
import PropertyCard from "@/components/landlord/property-card";
import StatTile from "@/components/landlord/stat-tile";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import { PropertyStatusLabel } from "@/constants/resources/landlord-resource";
import { ScreenRoutes } from "@/constants/screen";
import useDebounced from "@/hooks/useDebounced";
import useSession from "@/hooks/useSession";
import { NavigationHelper } from "@/utils/navigation-helper";
import { useAtomValue } from "jotai";
import {
  BuildingsIcon,
  ChatCircleDotsIcon,
  EnvelopeOpenIcon,
  HouseLineIcon,
  KeyIcon,
  ListChecksIcon,
  PlusIcon,
  WrenchIcon,
} from "phosphor-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

const STATUS_FILTERS = [
  { value: "", label: "All" },
  ...Object.entries(PropertyStatusLabel).map(([value, label]) => ({
    value,
    label,
  })),
];

export default function PropertiesScreen() {
  const { isLandlord } = useSession();
  const overview = useAtomValue(LandlordOverviewAtom);
  const properties = useAtomValue(LandlordPropertiesAtom);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("");
  const search = useDebounced(text);

  useEffect(() => {
    if (!isLandlord) return;
    void handleGetLandlordOverview();
    void handleGetRecords(null);
  }, [isLandlord]);

  useEffect(() => {
    if (!isLandlord) return;
    void handleGetLandlordProperties({
      q: search || undefined,
      status: status || undefined,
    });
  }, [isLandlord, search, status]);

  const data = overview.data;
  const refresh = () =>
    Promise.all([
      handleGetLandlordOverview(),
      handleGetLandlordProperties({
        q: search || undefined,
        status: status || undefined,
      }),
    ]);
  const go = (pathname: string) => () => NavigationHelper.push({ pathname });
  const firstLoad = properties.loading && properties.items.length === 0;
  const records = useAtomValue(RecordsAtom);
  const openRepairs = records.maintenance.filter(
    (issue) => issue.status !== "CLOSED",
  ).length;

  return (
    <Container
      underTabBar
      onRefresh={refresh}
      refreshing={(overview.loading || properties.loading) && !firstLoad}
    >
      {overview.error ? (
        <Banner
          title={overview.error}
          actionLabel="Try again"
          onAction={handleGetLandlordOverview}
        />
      ) : null}

      <View style={styles.tiles}>
        <StatTile
          icon={BuildingsIcon}
          value={data?.properties?.properties ?? "–"}
          label="Properties"
        />
        <StatTile
          icon={HouseLineIcon}
          value={data?.properties?.units ?? "–"}
          label="Units"
        />
        <StatTile
          icon={KeyIcon}
          value={data?.tenancies?.by_status.ACTIVE ?? 0}
          label="Current tenancies"
          onPress={go(ScreenRoutes.Main.tenancies_screen)}
        />
        <StatTile
          icon={EnvelopeOpenIcon}
          value={data?.tenancies?.pending_invitations ?? 0}
          label="Invitations waiting"
          highlight={(data?.tenancies?.pending_invitations ?? 0) > 0}
          onPress={go(ScreenRoutes.Main.tenancies_screen)}
        />
        <StatTile
          icon={ListChecksIcon}
          value={data?.tenancies?.ending_soon ?? 0}
          label="Ending in 60 days"
          highlight={(data?.tenancies?.ending_soon ?? 0) > 0}
          onPress={go(ScreenRoutes.Main.tenancies_screen)}
        />
        <StatTile
          icon={WrenchIcon}
          value={openRepairs}
          label="Open repairs"
          highlight={openRepairs > 0}
          onPress={() =>
            NavigationHelper.navigate({
              pathname: ScreenRoutes.Tab.records_screen,
            })
          }
        />
      </View>

      <ListGroup title="Manage">
        <ListRow
          icon={KeyIcon}
          title="Tenancies"
          subtitle="Invitations, terms and lifecycle"
          onPress={go(ScreenRoutes.Main.tenancies_screen)}
        />
        <ListRow
          icon={ChatCircleDotsIcon}
          title="Contact requests"
          subtitle="People asking about your rentals"
          onPress={go(ScreenRoutes.Main.landlord_requests_screen)}
        />
        <ListRow
          icon={WrenchIcon}
          title="Tradespeople"
          subtitle="Contacts you use for repairs"
          onPress={go(ScreenRoutes.Main.providers_screen)}
        />
      </ListGroup>

      <View style={styles.list}>
        <SectionTitle
          title="Properties"
          actionLabel="New property"
          onAction={go(ScreenRoutes.Main.property_new_screen)}
        />
        <SearchInput
          value={text}
          onChangeText={setText}
          placeholder="Search address or name"
        />
        <FadingScroll>
          {STATUS_FILTERS.map((item) => (
            <Chip
              key={item.value || "all"}
              label={item.label}
              selected={status === item.value}
              onPress={() => setStatus(item.value)}
            />
          ))}
        </FadingScroll>
        {properties.error ? (
          <Banner
            title={properties.error}
            actionLabel="Try again"
            onAction={refresh}
          />
        ) : null}
        {firstLoad ? <SkeletonBlock height={120} radius={Radius.card} /> : null}
        {!firstLoad && properties.items.length === 0 && !properties.error ? (
          <EmptyState
            icon={BuildingsIcon}
            title={text || status ? "No properties match" : "No properties yet"}
            message={
              text || status
                ? "Try another search or filter."
                : "Add your first property to start listing rentals and inviting tenants."
            }
            actionLabel={text || status ? undefined : "New property"}
            onAction={
              text || status
                ? undefined
                : go(ScreenRoutes.Main.property_new_screen)
            }
          />
        ) : null}
        {properties.items.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            onPress={() =>
              NavigationHelper.push({
                pathname: ScreenRoutes.Main.property(property.id),
              })
            }
          />
        ))}
        {hasMore(properties) ? (
          <Button
            label="Show more"
            variant="tonal"
            icon={PlusIcon}
            pending={properties.loading_more}
            onPress={() =>
              handleGetLandlordProperties(
                { q: search || undefined, status: status || undefined },
                properties.page + 1,
              )
            }
          />
        ) : null}
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  list: { gap: 14 },
});
