import { ClosureOutcome, IssuePhoto } from "@/@types/records/type";
import { EndPoints } from "@/api/api-config";
import { isException } from "@/api/api-helper";
import {
  handleAddIssuePhotos,
  handleAnswerClosure,
  handleClearIssue,
  handleGetIssueDetail,
  handleProposeClosure,
  handleRemoveIssuePhoto,
  handleWithdrawClosure,
} from "@/api/services/records/issue-action";
import { IssueAtom } from "@/api/services/records/issue-jotai";
import { handleGetTenancyExtras } from "@/api/services/tenancy/extra-action";
import { TenancyExtraAtom } from "@/api/services/tenancy/extra-jotai";
import IssueLandlordActions from "@/components/app/issue-landlord-actions";
import PaperList from "@/components/app/paper-list";
import LandlordPapers from "@/components/landlord/landlord-papers";
import useSession from "@/hooks/useSession";
import PhotoViewer from "@/components/app/photo-viewer";
import BottomSheet from "@/components/bottomsheet/bottom-sheet";
import Button from "@/components/button/button";
import Touchable from "@/components/button/touchable";
import Banner from "@/components/common/banner";
import Card from "@/components/common/card";
import Chip from "@/components/common/chip";
import { Confirm } from "@/components/common/confirm";
import Container from "@/components/common/container";
import EmptyState from "@/components/common/empty-state";
import FadingScroll from "@/components/common/fading-scroll";
import ListGroup from "@/components/common/list-group";
import ListRow from "@/components/common/list-row";
import RemoteImage from "@/components/common/remote-image";
import SectionTitle from "@/components/common/section-title";
import StatusPill from "@/components/common/status-pill";
import LabelInput from "@/components/input/label-input";
import SkeletonBlock from "@/components/skeleton/skeleton-block";
import { Radius } from "@/constants/dimension";
import {
  ClosureOutcomeLabel,
  IssuePriorityLabel,
  IssueStatusLabel,
  IssueVisitLabel,
} from "@/constants/resources/tenancy-detail-resource";
import { Type } from "@/constants/typography";
import { ThemeColors } from "@/core/theme/theme-types";
import useThemeStyle from "@/hooks/useThemeStyle";
import { ErrorMessage } from "@/utils/error-message-helper";
import { pickPhotos } from "@/utils/file-helper";
import { TimeHelper } from "@/utils/time-helper";
import { useLocalSearchParams } from "expo-router";
import { useAtomValue } from "jotai";
import {
  ImagesIcon,
  MagnifyingGlassIcon,
  WrenchIcon,
  XIcon,
} from "phosphor-react-native";
import { useEffect, useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";

const PHOTO = 96;

export default function IssueDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const issueId = Number(id);
  const { isLandlord } = useSession();
  const { themeStyle } = useThemeStyle(styles);
  const extras = useAtomValue(TenancyExtraAtom);
  const { detail, missing, error: loadError } = useAtomValue(IssueAtom);
  const issue = detail?.id === issueId ? detail : null;
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [closing, setClosing] = useState(false);
  const [outcome, setOutcome] = useState<ClosureOutcome>("FIXED");
  const [reason, setReason] = useState("");
  const [viewing, setViewing] = useState<number | null>(null);
  const tenancyId = issue?.tenancy_id ?? null;

  const load = () => handleGetIssueDetail(issueId);

  useEffect(() => {
    handleClearIssue();
    void handleGetIssueDetail(issueId);
    return handleClearIssue;
  }, [issueId]);

  useEffect(() => {
    if (tenancyId) void handleGetTenancyExtras(tenancyId, true);
  }, [tenancyId]);

  const run = async (action: Promise<unknown>) => {
    setError("");
    const result = await action;
    if (result && isException(result as never)) {
      setError(ErrorMessage(result as never).title);
      return false;
    }
    await load();
    return true;
  };

  const refresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (missing) {
    return (
      <Container edges={["bottom"]}>
        <EmptyState
          icon={MagnifyingGlassIcon}
          title="This repair isn't available"
          message="It may have been removed. Go back and choose another."
        />
      </Container>
    );
  }
  if (!issue) {
    return (
      <Container edges={["bottom"]}>
        {loadError ? (
          <Banner title={loadError} actionLabel="Try again" onAction={load} />
        ) : null}
        <SkeletonBlock height={180} radius={Radius.card} />
        <SkeletonBlock height={140} radius={Radius.card} />
      </Container>
    );
  }

  const open = issue.status !== "CLOSED";
  const can = (action: string) => issue.actions.includes(action);
  const closure = issue.open_closure;
  const priority = IssuePriorityLabel[issue.priority];
  const receipts =
    extras.tenancy_id === issue.tenancy_id
      ? extras.papers.filter((paper) => paper.maintenance_issue_id === issue.id)
      : [];
  const photoUrl = (photoId: number) =>
    EndPoints.maintenance_photo(issue.id, photoId);

  const answerClosure = (answer: "approve" | "reject") =>
    Confirm.show({
      title: answer === "approve" ? "Approve closing?" : "Reject closing?",
      message:
        answer === "approve"
          ? "The issue closes with the outcome that was proposed."
          : "The issue stays open and they are told.",
      confirmLabel: answer === "approve" ? "Approve" : "Reject",
      tone: answer === "approve" ? "primary" : "danger",
      onConfirm: async () => {
        if (closure)
          await run(handleAnswerClosure(issue.id, closure.id, answer));
      },
    });

  const withdraw = () =>
    Confirm.show({
      title: "Withdraw your proposal?",
      message: "The issue stays open and nothing changes.",
      confirmLabel: "Withdraw",
      onConfirm: async () => void (await run(handleWithdrawClosure(issue.id))),
    });

  const propose = async () => {
    if (!reason.trim()) return setError("Say why it can be closed.");
    if (await run(handleProposeClosure(issue.id, outcome, reason.trim()))) {
      setClosing(false);
      setReason("");
    }
  };

  const addPhotos = async () => {
    const picked = await pickPhotos();
    if (picked.length > 0) await run(handleAddIssuePhotos(issue.id, picked));
  };

  const removePhoto = (photo: IssuePhoto) =>
    Confirm.show({
      title: "Remove this photo?",
      message: "It is taken off the repair for everyone.",
      confirmLabel: "Remove photo",
      tone: "danger",
      onConfirm: async () =>
        void (await run(handleRemoveIssuePhoto(issue.id, photo.id))),
    });

  return (
    <Container edges={["bottom"]} onRefresh={refresh} refreshing={refreshing}>
      {error && !closing ? <Banner title={error} /> : null}

      <View style={themeStyle.hero}>
        <View style={themeStyle.pills}>
          <StatusPill
            label={IssueStatusLabel[issue.status]}
            tone={issue.status === "CLOSED" ? "success" : "warning"}
          />
          {priority ? <StatusPill {...priority} /> : null}
        </View>
        <Text accessibilityRole="header" style={themeStyle.title}>
          {issue.title}
        </Text>
        <Text style={themeStyle.meta}>
          {`${issue.property.name ?? issue.property.suburb}, ${issue.unit.name}`}
        </Text>
        <Text style={themeStyle.meta}>
          {`Reported ${TimeHelper.formatDate(issue.reported_at)} by ${issue.reported_by_name}`}
        </Text>
      </View>

      {closure ? (
        <Card>
          <Text style={themeStyle.cardTitle}>Closing was proposed</Text>
          <Text style={themeStyle.meta}>
            {`${closure.proposed_by} proposed: ${ClosureOutcomeLabel[closure.outcome]}`}
          </Text>
          <Text style={themeStyle.body}>{closure.reason}</Text>
          {can("APPROVE_CLOSURE") ? (
            <Button
              label="Approve closing"
              onPress={() => answerClosure("approve")}
            />
          ) : null}
          {can("REJECT_CLOSURE") ? (
            <Button
              label="Reject closing"
              variant="quiet"
              onPress={() => answerClosure("reject")}
            />
          ) : null}
          {can("WITHDRAW_CLOSURE") ? (
            <Button
              label="Withdraw proposal"
              variant="quiet"
              onPress={withdraw}
            />
          ) : null}
        </Card>
      ) : null}

      <IssueLandlordActions issue={issue} onDone={load} />

      {can("PROPOSE_CLOSURE") ? (
        <Button
          label="Propose closing this issue"
          variant="tonal"
          icon={WrenchIcon}
          onPress={() => setClosing(true)}
        />
      ) : null}

      {issue.assignment ? (
        <ListGroup
          title="Tradesperson"
          footer={
            issue.assignment.completed_at
              ? `Visit done ${TimeHelper.formatDate(issue.assignment.completed_at)}`
              : issue.assignment.scheduled_at
                ? `Booked for ${TimeHelper.formatDate(issue.assignment.scheduled_at)}`
                : "Booked, no time set yet"
          }
        >
          <ListRow
            icon={WrenchIcon}
            title={issue.assignment.provider.business_name}
            subtitle={[
              issue.assignment.provider.contact_name,
              issue.assignment.provider.phone_number,
              issue.assignment.provider.email,
              issue.assignment.provider.website,
              issue.assignment.provider.address,
            ]
              .filter(Boolean)
              .join("\n")}
            onPress={
              issue.assignment.provider.phone_number
                ? () =>
                    Linking.openURL(
                      `tel:${issue.assignment?.provider.phone_number}`,
                    )
                : undefined
            }
          />
        </ListGroup>
      ) : null}

      <ListGroup title="Details">
        {issue.category ? (
          <ListRow title="Kind of problem" value={issue.category.name} />
        ) : null}
        {issue.closure_outcome ? (
          <ListRow
            title="Outcome"
            value={ClosureOutcomeLabel[issue.closure_outcome]}
          />
        ) : null}
        <ListRow title="What was reported" subtitle={issue.description} />
      </ListGroup>

      {issue.photos.length > 0 || open ? (
        <View style={themeStyle.section}>
          <SectionTitle
            title="Photos"
            actionLabel={open ? "Add photos" : undefined}
            onAction={open ? addPhotos : undefined}
          />
          {issue.photos.length === 0 ? (
            <Text style={themeStyle.meta}>
              Photos help your landlord see the problem.
            </Text>
          ) : (
            <FadingScroll>
              {issue.photos.map((photo, index) => (
                <View key={photo.id} style={themeStyle.photo}>
                  <Touchable
                    accessibilityLabel={photo.caption ?? `Photo ${index + 1}`}
                    feedback="scale"
                    onPress={() => setViewing(index)}
                    style={themeStyle.photoTouch}
                  >
                    <RemoteImage
                      uri={photoUrl(photo.id)}
                      authorized
                      label={photo.caption ?? photo.name}
                      style={themeStyle.photoImage}
                      fallback={<ImagesIcon size={28} color="#888" />}
                    />
                  </Touchable>
                  {photo.is_mine && open ? (
                    <Touchable
                      accessibilityLabel="Remove photo"
                      feedback="scale"
                      onPress={() => removePhoto(photo)}
                      style={themeStyle.remove}
                    >
                      <XIcon size={14} color="#FFFFFF" weight="bold" />
                    </Touchable>
                  ) : null}
                </View>
              ))}
            </FadingScroll>
          )}
        </View>
      ) : null}

      {isLandlord && issue.tenancy_id ? (
        <LandlordPapers
          unitId={issue.unit.id}
          tenancyId={issue.tenancy_id}
          canPublish={open}
          issueId={issue.id}
        />
      ) : null}

      {!isLandlord && issue.tenancy_id && (receipts.length > 0 || open) ? (
        <PaperList
          papers={receipts}
          tenancyId={issue.tenancy_id}
          title="Receipts"
          issueId={issue.id}
          canUpload={open}
          uploadLabel="Add a receipt"
          emptyText="Receipts for this repair appear here."
          onChanged={() =>
            void handleGetTenancyExtras(issue.tenancy_id ?? 0, true)
          }
        />
      ) : null}

      <ListGroup title="History">
        {issue.history.map((entry) => (
          <ListRow
            key={`${entry.kind}-${entry.created_at}`}
            title={
              entry.to_status
                ? IssueStatusLabel[entry.to_status]
                : (IssueVisitLabel[entry.kind] ?? entry.kind)
            }
            subtitle={`${entry.actor}${entry.on_behalf_of ? `, for ${entry.on_behalf_of}` : ""} · ${entry.reason}`}
            value={TimeHelper.formatDate(entry.created_at)}
          />
        ))}
      </ListGroup>

      {closing ? (
        <BottomSheet
          visible
          title="Propose closing this issue"
          onClose={() => {
            setClosing(false);
            setError("");
          }}
          footer={<Button label="Send proposal" onPress={propose} />}
        >
          {error ? <Banner title={error} /> : null}
          <Text style={themeStyle.meta}>
            The other side has to approve before it closes.
          </Text>
          <FadingScroll>
            {(Object.keys(ClosureOutcomeLabel) as ClosureOutcome[]).map(
              (value) => (
                <Chip
                  key={value}
                  label={ClosureOutcomeLabel[value]}
                  selected={outcome === value}
                  onPress={() => setOutcome(value)}
                />
              ),
            )}
          </FadingScroll>
          <LabelInput
            label="Why it can be closed"
            value={reason}
            onChangeText={setReason}
            isMultiline
            maxLength={1000}
          />
        </BottomSheet>
      ) : null}

      {viewing !== null ? (
        <PhotoViewer
          photos={issue.photos}
          startAt={viewing}
          title={issue.title}
          urlFor={photoUrl}
          authorized
          onClose={() => setViewing(null)}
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
    section: { gap: 12 },
    photo: { width: PHOTO, height: PHOTO },
    photoTouch: { width: PHOTO, height: PHOTO },
    photoImage: { width: PHOTO, height: PHOTO, borderRadius: 16 },
    remove: {
      position: "absolute",
      top: 6,
      right: 6,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: "rgba(0,0,0,0.6)",
      alignItems: "center",
      justifyContent: "center",
    },
  });
