import { handleGetLandlordProviders } from "@/api/services/landlord/action";
import { LandlordProvidersAtom } from "@/api/services/landlord/jotai";
import { hasMore } from "@/api/services/landlord/paged";
import { handleGetProviderCategories } from "@/api/services/landlord/provider-action";
import Button from "@/components/button/button";
import Banner from "@/components/common/banner";
import Card from "@/components/common/card";
import Chip from "@/components/common/chip";
import Container from "@/components/common/container";
import EmptyState from "@/components/common/empty-state";
import FadingScroll from "@/components/common/fading-scroll";
import IconTile from "@/components/common/icon-tile";
import SectionTitle from "@/components/common/section-title";
import StatusPill from "@/components/common/status-pill";
import SearchInput from "@/components/input/search-input";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import { ScreenRoutes } from "@/constants/screen";
import { Type } from "@/constants/typography";
import { ThemeColors } from "@/core/theme/theme-types";
import useDebounced from "@/hooks/useDebounced";
import useThemeStyle from "@/hooks/useThemeStyle";
import { NavigationHelper } from "@/utils/navigation-helper";
import { useAtomValue } from "jotai";
import { PlusIcon, WrenchIcon } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

export default function ProvidersScreen() {
  const { themeStyle } = useThemeStyle(styles);
  const list = useAtomValue(LandlordProvidersAtom);
  const [categories, setCategories] = useState<
    { code: string; name: string }[]
  >([]);
  const [text, setText] = useState("");
  const [category, setCategory] = useState("");
  const search = useDebounced(text);
  const query = { q: search || undefined, category: category || undefined };

  useEffect(() => {
    void handleGetProviderCategories().then(setCategories);
  }, []);
  useEffect(() => {
    void handleGetLandlordProviders({
      q: search || undefined,
      category: category || undefined,
    });
  }, [search, category]);

  const firstLoad = list.loading && list.items.length === 0;
  const filtered = Boolean(text || category);
  const add = () =>
    NavigationHelper.push({ pathname: ScreenRoutes.Main.provider_new_screen });

  return (
    <Container
      edges={["bottom"]}
      onRefresh={() => handleGetLandlordProviders(query)}
      refreshing={list.loading && !firstLoad}
    >
      <SectionTitle
        title={`${list.count} ${list.count === 1 ? "tradesperson" : "tradespeople"}`}
        actionLabel="Add"
        onAction={add}
      />
      <SearchInput
        value={text}
        onChangeText={setText}
        placeholder="Search name, phone or email"
      />
      <FadingScroll>
        <Chip
          label="All"
          selected={!category}
          onPress={() => setCategory("")}
        />
        {categories.map((item) => (
          <Chip
            key={item.code}
            label={item.name}
            selected={category === item.code}
            onPress={() => setCategory(item.code)}
          />
        ))}
      </FadingScroll>
      {list.error ? (
        <Banner
          title={list.error}
          actionLabel="Try again"
          onAction={() => handleGetLandlordProviders(query)}
        />
      ) : null}
      {firstLoad ? <SkeletonBlock height={120} radius={Radius.card} /> : null}
      {!firstLoad && list.items.length === 0 && !list.error ? (
        <EmptyState
          icon={WrenchIcon}
          title={filtered ? "No tradespeople match" : "No tradespeople yet"}
          message={
            filtered
              ? "Try another search or kind of work."
              : "Add the electricians, plumbers and others you use, then book them for repairs."
          }
          actionLabel={filtered ? undefined : "Add tradesperson"}
          onAction={filtered ? undefined : add}
        />
      ) : null}
      {list.items.map((provider) => (
        <Card
          key={provider.id}
          onPress={() =>
            NavigationHelper.push({
              pathname: ScreenRoutes.Main.provider(provider.id),
            })
          }
          accessibilityLabel={provider.business_name}
        >
          <View style={themeStyle.head}>
            <IconTile icon={WrenchIcon} size={44} />
            <View style={themeStyle.text}>
              <Text style={themeStyle.title}>{provider.business_name}</Text>
              <Text style={themeStyle.note}>
                {[provider.contact_name, provider.phone_number, provider.email]
                  .filter(Boolean)
                  .join(" · ") || "No contact details yet"}
              </Text>
            </View>
          </View>
          <View style={themeStyle.pills}>
            {provider.categories.map((item) => (
              <StatusPill key={item.code} label={item.name} tone="primary" />
            ))}
            <StatusPill
              label={`${provider.properties.length} propert${provider.properties.length === 1 ? "y" : "ies"}`}
            />
          </View>
        </Card>
      ))}
      {hasMore(list) ? (
        <Button
          label="Show more"
          variant="tonal"
          icon={PlusIcon}
          pending={list.loading_more}
          onPress={() => handleGetLandlordProviders(query, list.page + 1)}
        />
      ) : null}
    </Container>
  );
}

const styles = (color: ThemeColors) =>
  StyleSheet.create({
    head: { flexDirection: "row", alignItems: "center", gap: 12 },
    text: { flex: 1, gap: 2 },
    title: { ...Type.headline, color: color.Text },
    note: { ...Type.footnote, color: color.TextSecondary },
    pills: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  });
