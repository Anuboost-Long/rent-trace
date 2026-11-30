import { MaintenanceIssue, MaintenanceStatus } from "@/@types/records/type";
import {
  handleClearRecords,
  handleGetRecords,
} from "@/api/services/records/action";
import { LandlordEvidence } from "@/@types/landlord/type";
import { handleGetLandlordEvidence } from "@/api/services/landlord/review-action";
import { RecordsAtom } from "@/api/services/records/jotai";
import LoginGate from "@/components/app/login-gate";
import PaperList from "@/components/app/paper-list";
import ReportIssueSheet from "@/components/app/report-issue-sheet";
import Button from "@/components/button/button";
import EvidenceReview from "@/components/landlord/evidence-review";
import Banner from "@/components/common/banner";
import Chip from "@/components/common/chip";
import Container from "@/components/common/container";
import EmptyState from "@/components/common/empty-state";
import FadingScroll from "@/components/common/fading-scroll";
import ListGroup from "@/components/common/list-group";
import ListRow from "@/components/common/list-row";
import StatusPill, { PillTone } from "@/components/common/status-pill";
import TabSwitcher, { TabItem } from "@/components/common/tab-switcher";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import { ScreenRoutes } from "@/constants/screen";
import useAppData from "@/hooks/useAppData";
import useSession from "@/hooks/useSession";
import { NavigationHelper } from "@/utils/navigation-helper";
import { TimeHelper } from "@/utils/time-helper";
import { useAtomValue } from "jotai";
import { ClipboardTextIcon, WrenchIcon } from "phosphor-react-native";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";

type Section = "maintenance" | "papers" | "condition" | "reports";

const LANDLORD_SECTIONS: TabItem<Section>[] = [
  { value: "maintenance", label: "Maintenance" },
  { value: "reports", label: "Reports" },
];

const SECTIONS: TabItem<Section>[] = [
  { value: "maintenance", label: "Maintenance" },
  { value: "papers", label: "Papers" },
  { value: "condition", label: "Condition" },
];

const ISSUE_STATUS: Record<
  MaintenanceStatus,
  { label: string; tone: PillTone }
> = {
  REPORTED: { label: "Reported", tone: "warning" },
  ACKNOWLEDGED: { label: "Acknowledged", tone: "primary" },
  IN_PROGRESS: { label: "In progress", tone: "primary" },
  CLOSED: { label: "Closed", tone: "success" },
};

const ISSUE_FILTERS = [
  { value: "", label: "All" },
  { value: "REPORTED", label: "Reported" },
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "CLOSED", label: "Closed" },
];

const issueSubtitle = (issue: MaintenanceIssue) =>
  `${issue.unit.name} · ${issue.property.name ?? issue.property.suburb}\nReported ${TimeHelper.formatDate(issue.reported_at)}`;

export default function RecordsScreen() {
  const { isAuthenticated, isTenant, isLandlord } = useSession();
  const [reports, setReports] = useState<LandlordEvidence[]>([]);
  const { tenancy } = useAppData(isTenant);
  const records = useAtomValue(RecordsAtom);
  const [section, setSection] = useState<Section>("maintenance");
  const [reporting, setReporting] = useState(false);
  const [issueFilter, setIssueFilter] = useState("");
  const selected = tenancy.list.find((item) => item.id === tenancy.selected_id);
  const detail = tenancy.detail?.id === selected?.id ? tenancy.detail : null;
  const tenancyId = isTenant ? (selected?.id ?? null) : null;
  const firstLoad =
    records.loading &&
    records.maintenance.length === 0 &&
    records.papers.length === 0;
  const active = isTenant || isLandlord ? section : "maintenance";
  const loadReports = async () => setReports(await handleGetLandlordEvidence());
  useEffect(() => {
    if (isLandlord) void handleGetLandlordEvidence().then(setReports);
  }, [isLandlord]);
  const shownIssues = issueFilter
    ? records.maintenance.filter((issue) => issue.status === issueFilter)
    : records.maintenance;

  const refresh = useCallback(() => handleGetRecords(tenancyId), [tenancyId]);

  useEffect(() => {
    if (isAuthenticated) void refresh();
    else handleClearRecords();
  }, [isAuthenticated, refresh]);

  if (!isAuthenticated) {
    return (
      <Container underTabBar>
        <LoginGate
          title="Log in to see your records"
          message="Repairs, papers and the condition of your home are kept here once you log in."
          icon={ClipboardTextIcon}
        />
      </Container>
    );
  }

  return (
    <Container
      underTabBar
      onRefresh={refresh}
      refreshing={records.loading && !firstLoad}
    >
      {isLandlord ? (
        <TabSwitcher
          label="Records"
          tabs={LANDLORD_SECTIONS}
          value={section}
          onChange={setSection}
        />
      ) : null}
      {isTenant ? (
        <TabSwitcher
          label="Records"
          tabs={SECTIONS}
          value={section}
          onChange={setSection}
        />
      ) : null}
      {records.error ? (
        <Banner
          title={records.error}
          actionLabel="Try again"
          onAction={refresh}
        />
      ) : null}
      {firstLoad ? <SkeletonBlock height={220} radius={Radius.card} /> : null}

      {isTenant && active === "maintenance" && selected?.is_current ? (
        <Button
          label="Report an issue"
          variant="tonal"
          icon={WrenchIcon}
          onPress={() => setReporting(true)}
        />
      ) : null}

      {active === "maintenance" && records.maintenance.length > 0 ? (
        <FadingScroll>
          {ISSUE_FILTERS.map((item) => (
            <Chip
              key={item.value || "all"}
              label={item.label}
              selected={issueFilter === item.value}
              onPress={() => setIssueFilter(item.value)}
            />
          ))}
        </FadingScroll>
      ) : null}

      {!firstLoad && active === "maintenance" ? (
        records.maintenance.length === 0 ? (
          <EmptyState
            icon={WrenchIcon}
            title="No repairs reported"
            message="Repairs that are reported on your home appear here with their progress."
          />
        ) : (
          <ListGroup
            title={`${records.maintenance.length} repair${records.maintenance.length === 1 ? "" : "s"}`}
          >
            {shownIssues.map((issue) => (
              <ListRow
                key={issue.id}
                title={issue.title}
                subtitle={issueSubtitle(issue)}
                trailing={<StatusPill {...ISSUE_STATUS[issue.status]} />}
                onPress={() =>
                  NavigationHelper.push({
                    pathname: ScreenRoutes.Main.issue(issue.id),
                  })
                }
              />
            ))}
          </ListGroup>
        )
      ) : null}

      {!firstLoad && active === "papers" ? (
        <PaperList
          papers={records.papers}
          tenancyId={tenancyId ?? 0}
          canUpload={Boolean(selected?.is_current)}
          onChanged={() => void refresh()}
        />
      ) : null}

      {isLandlord && active === "reports" ? (
        <EvidenceReview
          reports={reports}
          title={`${reports.length} report${reports.length === 1 ? "" : "s"}`}
          emptyText="Reports your tenants send about the state of a place appear here for you to review."
          onChanged={loadReports}
        />
      ) : null}

      {isTenant && active === "condition" ? (
        !detail || detail.unit_conditions.length === 0 ? (
          <EmptyState
            icon={ClipboardTextIcon}
            title="No condition notes shared yet"
            message="Your landlord chooses which condition notes you can see."
          />
        ) : (
          <ListGroup title="Condition of your home">
            {detail.unit_conditions.map((note) => (
              <ListRow
                key={note.id}
                title={note.title}
                subtitle={[
                  note.description,
                  `Checked ${TimeHelper.formatDate(note.observed_at)}`,
                ]
                  .filter(Boolean)
                  .join("\n")}
              />
            ))}
          </ListGroup>
        )
      ) : null}
      <View />
      {reporting && tenancyId ? (
        <ReportIssueSheet
          tenancyId={tenancyId}
          onClose={() => setReporting(false)}
          onDone={() => void refresh()}
        />
      ) : null}
    </Container>
  );
}
