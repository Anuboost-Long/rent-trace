import { LandlordEvidence, LandlordInvitation } from "@/@types/landlord/type";
import { handleGetLandlordEvidence } from "@/api/services/landlord/review-action";
import EvidenceReview from "@/components/landlord/evidence-review";
import LandlordPapers from "@/components/landlord/landlord-papers";
import UnitConditions from "@/components/landlord/unit-conditions";
import { isException } from "@/api/api-helper";
import { LandlordTenancyAtom } from "@/api/services/landlord/jotai";
import {
  handleGetLandlordTenancy,
  handleInvitationAction,
  handleTenancyAction,
  handleWithdrawChange,
} from "@/api/services/landlord/tenancy-action";
import Button from "@/components/button/button";
import Banner from "@/components/common/banner";
import Card from "@/components/common/card";
import { Confirm } from "@/components/common/confirm";
import Container from "@/components/common/container";
import ListGroup from "@/components/common/list-group";
import ListRow from "@/components/common/list-row";
import SectionTitle from "@/components/common/section-title";
import StatusPill, { PillTone } from "@/components/common/status-pill";
import TabSwitcher, { TabItem } from "@/components/common/tab-switcher";
import InviteTenantSheet from "@/components/landlord/invite-tenant-sheet";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import {
  TermChangeStatusLabel,
  changedTerms,
} from "@/constants/resources/tenancy-detail-resource";
import {
  TenancyStatusLabel,
  TenancyStatusTone,
  formatMoney,
  formatRent,
} from "@/constants/resources/tenancy-resource";
import { ScreenRoutes } from "@/constants/screen";
import { Type } from "@/constants/typography";
import { ThemeColors } from "@/core/theme/theme-types";
import useThemeStyle from "@/hooks/useThemeStyle";
import { ErrorMessage } from "@/utils/error-message-helper";
import { NavigationHelper } from "@/utils/navigation-helper";
import { TimeHelper } from "@/utils/time-helper";
import { useLocalSearchParams } from "expo-router";
import { useAtomValue } from "jotai";
import { PencilSimpleIcon, UserPlusIcon } from "phosphor-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

type TabKey = "overview" | "people" | "papers" | "condition";
const TABS: TabItem<TabKey>[] = [
  { value: "overview", label: "Overview" },
  { value: "people", label: "People" },
  { value: "papers", label: "Papers" },
  { value: "condition", label: "Condition" },
];

const LIFECYCLE = {
  activate: {
    label: "Start tenancy",
    title: "Start this tenancy?",
    message:
      "It becomes active and the tenants are told it has started. You need at least one tenant, and the unit can't have another active tenancy in the same period.",
    tone: "primary" as const,
  },
  end: {
    label: "End tenancy",
    title: "End this tenancy?",
    message:
      "Today becomes the end date unless it already ended earlier, and every tenant is marked as having left. This can't be undone.",
    tone: "danger" as const,
  },
  cancel: {
    label: "Cancel tenancy",
    title: "Cancel this tenancy?",
    message:
      "It never starts and any tenants who joined are released. This can't be undone.",
    tone: "danger" as const,
  },
};

const ACTIONS_FOR = {
  DRAFT: ["activate", "cancel"],
  PENDING: ["cancel"],
  ACTIVE: ["end"],
  ENDED: [],
  CANCELLED: [],
} as const;

const INVITATION: Record<string, { label: string; tone: PillTone }> = {
  PENDING: { label: "Pending", tone: "warning" },
  ACCEPTED: { label: "Accepted", tone: "success" },
  DECLINED: { label: "Declined", tone: "danger" },
  REVOKED: { label: "Revoked", tone: "neutral" },
  EXPIRED: { label: "Expired", tone: "neutral" },
};

const waitingText = (waiting: string[]) =>
  waiting.includes("LANDLORD") && waiting.includes("INVITEE")
    ? "Waiting for the landlord and for them to accept"
    : waiting.includes("LANDLORD")
      ? "Waiting for the landlord"
      : "Waiting for them to accept";

export default function LandlordTenancyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tenancyId = Number(id);
  const { themeStyle } = useThemeStyle(styles);
  const {
    detail,
    loading,
    error: loadError,
  } = useAtomValue(LandlordTenancyAtom);
  const tenancy = detail?.id === tenancyId ? detail : null;
  const [tab, setTab] = useState<TabKey>("overview");
  const [error, setError] = useState("");
  const [inviting, setInviting] = useState(false);
  const [evidence, setEvidence] = useState<LandlordEvidence[]>([]);
  const unitId = tenancy?.unit.id;
  const loadEvidence = async () => {
    if (unitId) setEvidence(await handleGetLandlordEvidence(unitId));
  };
  useEffect(() => {
    if (unitId) void handleGetLandlordEvidence(unitId).then(setEvidence);
  }, [unitId]);

  useEffect(() => {
    void handleGetLandlordTenancy(tenancyId);
  }, [tenancyId]);

  const run = async (action: Promise<unknown>) => {
    setError("");
    const result = await action;
    if (result && isException(result as never)) {
      setError(ErrorMessage(result as never).title);
      return false;
    }
    return true;
  };

  if (!tenancy) {
    return (
      <Container edges={["bottom"]}>
        {loadError ? (
          <Banner
            title={loadError}
            actionLabel="Try again"
            onAction={() => handleGetLandlordTenancy(tenancyId)}
          />
        ) : null}
        {loading || !loadError ? (
          <SkeletonBlock height={220} radius={Radius.card} />
        ) : null}
      </Container>
    );
  }

  const closed = tenancy.status === "ENDED" || tenancy.status === "CANCELLED";
  const lifecycle = ACTIONS_FOR[tenancy.status];
  const change = tenancy.pending_change;
  const history = tenancy.term_history.filter(
    (entry) => changedTerms(entry).length > 0,
  );

  const confirmLifecycle = (action: "activate" | "end" | "cancel") =>
    Confirm.show({
      title: LIFECYCLE[action].title,
      message: LIFECYCLE[action].message,
      confirmLabel: LIFECYCLE[action].label,
      tone: LIFECYCLE[action].tone,
      onConfirm: async () =>
        void (await run(handleTenancyAction(tenancyId, action))),
    });

  const confirmInvitation = (
    invitation: LandlordInvitation,
    action: "decline" | "revoke",
  ) =>
    Confirm.show({
      title:
        action === "revoke"
          ? "Revoke this invitation?"
          : "Decline this request?",
      message:
        action === "revoke"
          ? "The email link stops working."
          : "The tenant is told you declined.",
      confirmLabel: action === "revoke" ? "Revoke" : "Decline",
      tone: "danger",
      onConfirm: async () =>
        void (await run(
          handleInvitationAction(tenancyId, invitation.id, action),
        )),
    });

  return (
    <Container
      edges={["bottom"]}
      onRefresh={() => handleGetLandlordTenancy(tenancyId)}
      refreshing={loading}
    >
      <View style={themeStyle.hero}>
        <View style={themeStyle.pills}>
          <StatusPill
            label={TenancyStatusLabel[tenancy.status]}
            tone={TenancyStatusTone[tenancy.status]}
          />
          <StatusPill label={tenancy.reference_no} />
        </View>
        <Text
          accessibilityRole="header"
          style={themeStyle.title}
        >{`${tenancy.property.name ?? tenancy.property.suburb}, ${tenancy.unit.name}`}</Text>
        <Text style={themeStyle.meta}>
          {tenancy.end_date
            ? `${TimeHelper.formatDate(tenancy.start_date)} to ${TimeHelper.formatDate(tenancy.end_date)}`
            : `From ${TimeHelper.formatDate(tenancy.start_date)}`}
        </Text>
      </View>

      {error ? <Banner title={error} /> : null}
      <TabSwitcher
        label="Tenancy sections"
        tabs={TABS}
        value={tab}
        onChange={setTab}
      />

      {tab === "overview" ? (
        <View style={themeStyle.stack}>
          {change ? (
            <Card>
              <Text style={themeStyle.cardTitle}>
                A rent or bond change is waiting
              </Text>
              <Text
                style={themeStyle.meta}
              >{`Proposed by ${change.proposed_by ?? "you"}. Expires ${TimeHelper.formatDate(change.expires_at)}.`}</Text>
              {changedTerms(change).map((row) => (
                <Text key={row.label} style={themeStyle.body}>
                  {`${row.label}  ${row.before}  to  ${row.after}`}
                </Text>
              ))}
              {change.approvals.map((person) => (
                <Text key={person.name} style={themeStyle.meta}>
                  {`${person.name}: ${person.decision === "APPROVED" ? "Approved" : person.decision === "DECLINED" ? "Declined" : "Waiting"}`}
                </Text>
              ))}
              {!closed ? (
                <Button
                  label="Withdraw proposal"
                  variant="quiet"
                  onPress={() =>
                    Confirm.show({
                      title: "Withdraw this proposal?",
                      message: "Nothing changes and the tenants are told.",
                      confirmLabel: "Withdraw",
                      onConfirm: async () =>
                        void (await run(
                          handleWithdrawChange(tenancyId, change.id),
                        )),
                    })
                  }
                />
              ) : null}
            </Card>
          ) : null}

          <ListGroup title="Terms">
            <ListRow
              title="Rent"
              value={formatRent(tenancy.rent_amount, tenancy.rent_frequency)}
            />
            <ListRow title="Bond" value={formatMoney(tenancy.bond_amount)} />
            <ListRow
              title="Starts"
              value={TimeHelper.formatDate(tenancy.start_date)}
            />
            <ListRow
              title="Ends"
              value={
                tenancy.end_date
                  ? TimeHelper.formatDate(tenancy.end_date)
                  : "Ongoing"
              }
            />
            {tenancy.max_occupants ? (
              <ListRow
                title="Most people"
                value={String(tenancy.max_occupants)}
              />
            ) : null}
          </ListGroup>

          {tenancy.notes ? (
            <ListGroup title="Private notes">
              <ListRow title={tenancy.notes} titleLines={0} />
            </ListGroup>
          ) : null}

          {!closed ? (
            <Button
              label="Edit terms"
              variant="tonal"
              icon={PencilSimpleIcon}
              onPress={() =>
                NavigationHelper.push({
                  pathname: ScreenRoutes.Main.tenancy_edit(tenancyId),
                })
              }
            />
          ) : null}
          {lifecycle.map((action) => (
            <Button
              key={action}
              label={LIFECYCLE[action].label}
              variant={action === "activate" ? "primary" : "quiet"}
              onPress={() => confirmLifecycle(action)}
            />
          ))}

          {history.length > 0 ? (
            <ListGroup title="Rent and bond history">
              {history.map((entry) => (
                <ListRow
                  key={entry.id}
                  title={changedTerms(entry)
                    .map((row) => `${row.label} ${row.before} to ${row.after}`)
                    .join("\n")}
                  subtitle={`${TimeHelper.formatDate(entry.decided_at ?? entry.created_at)}${entry.proposed_by ? ` by ${entry.proposed_by}` : ""}`}
                  trailing={
                    <StatusPill
                      label={
                        TermChangeStatusLabel[entry.status] ?? entry.status
                      }
                    />
                  }
                />
              ))}
            </ListGroup>
          ) : null}
        </View>
      ) : null}

      {tab === "people" ? (
        <View style={themeStyle.stack}>
          <ListGroup
            title="Tenants"
            footer={
              tenancy.max_occupants
                ? `Up to ${tenancy.max_occupants} people can live here.`
                : undefined
            }
          >
            {tenancy.tenants.map((person) => (
              <ListRow
                key={person.user_id}
                title={`${person.first_name} ${person.last_name}`}
                subtitle={`Joined ${TimeHelper.formatDate(person.joined_at)}`}
                trailing={
                  person.is_primary ? (
                    <StatusPill label="Primary tenant" tone="primary" />
                  ) : undefined
                }
              />
            ))}
          </ListGroup>

          <SectionTitle
            title="Invitations"
            actionLabel={closed ? undefined : "Invite a tenant"}
            onAction={closed ? undefined : () => setInviting(true)}
          />
          {tenancy.invitations.length === 0 ? (
            <Text style={themeStyle.meta}>
              Invite the people who will rent this place. They get an email link
              that lasts 7 days.
            </Text>
          ) : (
            tenancy.invitations.map((invitation) => {
              const status =
                INVITATION[invitation.status] ?? INVITATION.PENDING;
              const open =
                invitation.status === "PENDING" ||
                invitation.status === "EXPIRED";
              const tenantAsk =
                invitation.status === "PENDING" &&
                invitation.requested_by_tenant &&
                invitation.waiting_on.includes("LANDLORD");
              return (
                <Card key={invitation.id}>
                  <View style={themeStyle.invHead}>
                    <View style={themeStyle.invText}>
                      <Text style={themeStyle.cardTitle}>
                        {invitation.email}
                      </Text>
                      <Text style={themeStyle.meta}>
                        {[
                          invitation.is_primary ? "Primary tenant" : "Tenant",
                          invitation.status === "PENDING"
                            ? waitingText(invitation.waiting_on)
                            : null,
                          invitation.requested_by
                            ? `Asked by ${invitation.requested_by}`
                            : null,
                          invitation.status === "PENDING"
                            ? `Expires ${TimeHelper.formatDate(invitation.expires_at)}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join("\n")}
                      </Text>
                    </View>
                    <StatusPill {...status} />
                  </View>
                  {open && !closed ? (
                    <View style={themeStyle.row}>
                      {tenantAsk ? (
                        <>
                          <Button
                            label="Approve"
                            buttonStyle={themeStyle.small}
                            onPress={() =>
                              run(
                                handleInvitationAction(
                                  tenancyId,
                                  invitation.id,
                                  "approve",
                                ),
                              )
                            }
                          />
                          <Button
                            label="Decline"
                            variant="quiet"
                            buttonStyle={themeStyle.small}
                            onPress={() =>
                              confirmInvitation(invitation, "decline")
                            }
                          />
                        </>
                      ) : null}
                      {!invitation.invitee_accepted_at ? (
                        <Button
                          label="Resend"
                          variant="tonal"
                          buttonStyle={themeStyle.small}
                          onPress={() =>
                            run(
                              handleInvitationAction(
                                tenancyId,
                                invitation.id,
                                "resend",
                              ),
                            )
                          }
                        />
                      ) : null}
                      <Button
                        label="Revoke"
                        variant="quiet"
                        buttonStyle={themeStyle.small}
                        onPress={() => confirmInvitation(invitation, "revoke")}
                      />
                    </View>
                  ) : null}
                </Card>
              );
            })
          )}
          {!closed ? (
            <Button
              label="Invite a tenant"
              variant="tonal"
              icon={UserPlusIcon}
              onPress={() => setInviting(true)}
            />
          ) : null}
        </View>
      ) : null}

      {tab === "papers" ? (
        <LandlordPapers
          unitId={tenancy.unit.id}
          tenancyId={tenancyId}
          canPublish={!closed}
        />
      ) : null}

      {tab === "condition" ? (
        <View style={themeStyle.stack}>
          <EvidenceReview
            title="Reports from tenants"
            emptyText="Reports your tenants send about the state of the place appear here for you to review."
            reports={evidence.filter(
              (report) => report.tenancy_id === tenancyId,
            )}
            onChanged={loadEvidence}
          />
          <UnitConditions unitId={tenancy.unit.id} canEdit={!closed} />
        </View>
      ) : null}

      {inviting ? (
        <InviteTenantSheet
          tenancyId={tenancyId}
          onClose={() => setInviting(false)}
        />
      ) : null}
    </Container>
  );
}

const styles = (color: ThemeColors) =>
  StyleSheet.create({
    hero: { gap: 8 },
    pills: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    title: { ...Type.largeTitle, color: color.Text },
    meta: { ...Type.callout, color: color.TextSecondary },
    body: { ...Type.body, color: color.Text },
    cardTitle: { ...Type.headline, color: color.Text },
    stack: { gap: 16 },
    row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
    small: { height: 40, paddingHorizontal: 16 },
    invHead: {
      flexDirection: "row",
      alignItems: "flex-start",
      justifyContent: "space-between",
      gap: 12,
    },
    invText: { flex: 1, gap: 2 },
  });
