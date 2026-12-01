import { ChangeRequest, Condition } from '@/@types/tenancy/type';
import { handleGetTenancies, handleSelectTenancy } from '@/api/services/tenancy/action';
import { handleGetTenancyExtras } from '@/api/services/tenancy/extra-action';
import { TenancyExtraAtom } from '@/api/services/tenancy/extra-jotai';
import { TenancyAtom } from '@/api/services/tenancy/jotai';
import {
	handleRequestCorrection,
	handleWithdrawRequest
} from '@/api/services/tenancy/request-action';
import EvidenceSheet from '@/components/app/evidence-sheet';
import HousematesSection from '@/components/app/housemates-section';
import PaperList from '@/components/app/paper-list';
import ReportConditionSheet from '@/components/app/report-condition-sheet';
import ReportIssueSheet from '@/components/app/report-issue-sheet';
import RequestSheet from '@/components/app/request-sheet';
import TermChangePanel from '@/components/app/term-change-panel';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import TabSwitcher, { TabItem } from '@/components/common/tab-switcher';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius, Space } from '@/constants/dimension';
import { UnitTypeLabel } from '@/constants/resources/listing-resource';
import {
	EvidenceStatus,
	RequestStatus,
	TermChangeStatusLabel,
	changedTerms
} from '@/constants/resources/tenancy-detail-resource';
import {
	TenancyStatusLabel,
	TenancyStatusTone,
	formatMoney,
	formatRent
} from '@/constants/resources/tenancy-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import { MagnifyingGlassIcon, WrenchIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
	scrollTo,
	useAnimatedRef,
	useAnimatedScrollHandler,
	useSharedValue
} from 'react-native-reanimated';
import { runOnUI } from 'react-native-worklets';

type TabKey = 'overview' | 'people' | 'papers' | 'conditions';

const TABS: TabItem<TabKey>[] = [
	{ value: 'overview', label: 'Overview' },
	{ value: 'people', label: 'People' },
	{ value: 'papers', label: 'Papers' },
	{ value: 'conditions', label: 'Condition' }
];

export default function TenancyDetailScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { width } = useWindowDimensions();
	const { id } = useLocalSearchParams<{ id: string }>();
	const tenancyId = Number(id);
	const tenancy = useAtomValue(TenancyAtom);
	const extra = useAtomValue(TenancyExtraAtom);
	const item = tenancy.list.find((entry) => entry.id === tenancyId);
	const detail = tenancy.detail?.id === tenancyId ? tenancy.detail : null;
	const extras = extra.tenancy_id === tenancyId ? extra : null;
	const current = item?.is_current ?? false;
	const [refreshing, setRefreshing] = useState(false);
	const [dialog, setDialog] = useState<'issue' | 'condition' | null>(null);
	const [tab, setTab] = useState<TabKey>('overview');
	const tabIndex = TABS.findIndex((item) => item.value === tab);
	const tabProgress = useSharedValue(tabIndex);
	const pager = useAnimatedRef<Animated.ScrollView>();
	const pageWidth = Math.min(width, Dimension.ContentMaxWidth);
	const pagerScroll = useAnimatedScrollHandler({
		onScroll: (event) => {
			tabProgress.value = event.contentOffset.x / pageWidth;
		}
	});
	const waitingPapers = (extras?.papers ?? []).filter(
		(paper) =>
			paper.versions.find((version) => version.id === paper.current_version_id)?.confirmation ===
			'WAITING'
	).length;
	const needReply = (extras?.reported ?? []).filter(
		(report) => report.status === 'NEEDS_INFORMATION'
	).length;
	const badges: Record<TabKey, number> = {
		overview: detail?.pending_change ? 1 : 0,
		people: 0,
		papers: waitingPapers,
		conditions: needReply
	};
	const tabsWithBadges = TABS.map((item) => ({
		...item,
		badge: badges[item.value]
	}));
	const changeTab = (next: TabKey) => {
		const nextIndex = TABS.findIndex((item) => item.value === next);
		if (nextIndex === tabIndex) return;

		setTab(next);
		runOnUI(() => {
			scrollTo(pager, nextIndex * pageWidth, 0, true);
		})();
	};
	const settleTab = (offset: number) => {
		const nextIndex = Math.max(0, Math.min(TABS.length - 1, Math.round(offset / pageWidth)));
		if (nextIndex === tabIndex) return;

		setTab(TABS[nextIndex].value);
	};
	const [correcting, setCorrecting] = useState<Condition | null>(null);
	const [openReport, setOpenReport] = useState<number | null>(null);
	const openedReport = extras?.reported.find((report) => report.id === openReport) ?? null;
	const waitingIds = (extras?.requests ?? [])
		.filter((request) => request.status === 'PENDING_REVIEW')
		.flatMap((request) => request.record_ids);
	const withdrawRequest = (request: ChangeRequest) =>
		Confirm.show({
			title: 'Withdraw this request?',
			message: 'An admin will no longer decide on it.',
			confirmLabel: 'Withdraw',
			tone: 'danger',
			onConfirm: async () => void (await handleWithdrawRequest(tenancyId, request.kind, request.id))
		});

	const loadAll = () =>
		Promise.all([handleSelectTenancy(tenancyId), handleGetTenancyExtras(tenancyId, current)]);
	const known = item !== undefined;
	const listLoaded = tenancy.loaded;
	useEffect(() => {
		if (!listLoaded) void handleGetTenancies();
	}, [listLoaded]);
	useEffect(() => {
		if (known) {
			void handleSelectTenancy(tenancyId);
			void handleGetTenancyExtras(tenancyId, current);
		}
	}, [known, tenancyId, current]);

	const refresh = async () => {
		setRefreshing(true);
		await loadAll();
		setRefreshing(false);
	};
	const reloadExtras = () => void handleGetTenancyExtras(tenancyId, current);

	if (!item && !tenancy.loaded) {
		return (
			<Container edges={['bottom']}>
				<SkeletonBlock height={180} radius={Radius.card} />
				<SkeletonBlock height={140} radius={Radius.card} />
			</Container>
		);
	}

	if (!item) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={MagnifyingGlassIcon}
					title="This tenancy isn't available"
					message="Go back to your tenancies and choose another."
				/>
			</Container>
		);
	}

	const history = (detail?.term_history ?? []).filter((change) => changedTerms(change).length > 0);

	return (
		<Container edges={['bottom']} onRefresh={refresh} refreshing={refreshing}>
			{tenancy.error ? (
				<Banner title={tenancy.error} actionLabel="Try again" onAction={loadAll} />
			) : null}

			{detail?.pending_change ? (
				<TermChangePanel tenancyId={tenancyId} change={detail.pending_change} />
			) : null}

			<TabSwitcher
				label="Tenancy sections"
				tabs={tabsWithBadges}
				value={tab}
				onChange={changeTab}
				progress={tabProgress}
			/>

			<Animated.ScrollView
				ref={pager}
				horizontal
				pagingEnabled
				onScroll={pagerScroll}
				onMomentumScrollEnd={(event) => settleTab(event.nativeEvent.contentOffset.x)}
				scrollEventThrottle={16}
				showsHorizontalScrollIndicator={false}
				style={themeStyle.pager}
			>
				{TABS.map((page) => (
					<View key={page.value} style={[themeStyle.page, { width: pageWidth }]}>
						{page.value === 'overview' ? (
							<View style={themeStyle.pane}>
								{item.status === 'ACTIVE' && current ? (
									<Button
										label="Report an issue"
										variant="tonal"
										icon={WrenchIcon}
										onPress={() => setDialog('issue')}
									/>
								) : null}

								<View style={themeStyle.homeOverview}>
									<StatusPill
										label={TenancyStatusLabel[item.status]}
										tone={TenancyStatusTone[item.status]}
									/>
									<Text style={themeStyle.eyebrow}>YOUR HOME</Text>
									<Text style={themeStyle.homeTitle}>{item.unit.name}</Text>
									<Text style={themeStyle.homeMeta}>
										{UnitTypeLabel[item.unit.unit_type] ?? item.unit.unit_type}
									</Text>
									<Text style={themeStyle.address}>
										{[
											item.property.address_line_1,
											item.property.address_line_2,
											`${item.property.suburb} ${item.property.state} ${item.property.postcode}`
										]
											.filter(Boolean)
											.join('\n')}
									</Text>
									{item.unit.description ? (
										<Text style={themeStyle.description}>{item.unit.description}</Text>
									) : null}
									<Text
										style={themeStyle.landlord}
									>{`Managed by ${item.landlord ?? 'your landlord'}`}</Text>
								</View>

								<View style={themeStyle.agreement}>
									<Text style={themeStyle.eyebrow}>AGREEMENT</Text>
									<View style={themeStyle.agreementGrid}>
										<View style={themeStyle.agreementFact}>
											<Text style={themeStyle.factLabel}>RENT</Text>
											<Text style={themeStyle.rent}>
												{formatRent(item.rent_amount, item.rent_frequency)}
											</Text>
										</View>
										<View style={themeStyle.agreementFact}>
											<Text style={themeStyle.factLabel}>BOND</Text>
											<Text style={themeStyle.factValue}>{formatMoney(item.bond_amount)}</Text>
										</View>
										<View style={themeStyle.agreementFact}>
											<Text style={themeStyle.factLabel}>STARTED</Text>
											<Text style={themeStyle.factValue}>
												{TimeHelper.formatDate(item.start_date)}
											</Text>
										</View>
										<View style={themeStyle.agreementFact}>
											<Text style={themeStyle.factLabel}>{item.end_date ? 'ENDS' : 'TERM'}</Text>
											<Text style={themeStyle.factValue}>
												{item.end_date ? TimeHelper.formatDate(item.end_date) : 'Ongoing'}
											</Text>
										</View>
									</View>
									<Text
										style={themeStyle.reference}
									>{`Reference ${item.reference_no} · Joined ${TimeHelper.formatDate(item.joined_at)}`}</Text>
								</View>

								{history.length > 0 ? (
									<ListGroup title="Rent and bond history">
										{history.map((change) => (
											<ListRow
												key={change.id}
												title={changedTerms(change)
													.map((row) => `${row.label} ${row.before} to ${row.after}`)
													.join('\n')}
												subtitle={`${TimeHelper.formatDate(change.decided_at ?? change.created_at)}${change.proposed_by ? ` by ${change.proposed_by}` : ''}`}
												trailing={
													<StatusPill
														label={TermChangeStatusLabel[change.status] ?? change.status}
													/>
												}
											/>
										))}
									</ListGroup>
								) : null}
							</View>
						) : null}

						{page.value === 'people' ? (
							<View style={themeStyle.pane}>
								{detail ? (
									<HousematesSection
										tenancyId={tenancyId}
										housemates={detail.housemates}
										requests={detail.housemate_requests}
										canInvite={current}
										current={current}
										maxPeople={detail.max_occupants}
										peopleCount={detail.people_count}
									/>
								) : (
									<SkeletonBlock height={120} radius={Radius.card} />
								)}

								{current ? (
									<ListGroup
										title="Tradespeople"
										footer={
											extras && extras.providers.length === 0
												? "Your landlord hasn't added any yet. Report a repair and they'll arrange someone."
												: 'Contacts your landlord uses for this property.'
										}
									>
										{(extras?.providers ?? []).map((provider) => (
											<ListRow
												key={provider.id}
												title={provider.business_name}
												subtitle={[
													provider.categories.map((category) => category.name).join(', '),
													provider.description,
													provider.contact_name,
													provider.phone_number,
													provider.email
												]
													.filter(Boolean)
													.join('\n')}
												trailing={
													provider.is_recommended ? (
														<StatusPill label="Preferred" tone="primary" />
													) : undefined
												}
											/>
										))}
									</ListGroup>
								) : null}
							</View>
						) : null}

						{page.value === 'papers' ? (
							<View style={themeStyle.pane}>
								{extras && (extras.papers.length > 0 || current) ? (
									<PaperList
										papers={extras.papers}
										tenancyId={tenancyId}
										title="Papers"
										canUpload={current}
										onChanged={reloadExtras}
									/>
								) : null}
							</View>
						) : null}

						{page.value === 'conditions' ? (
							<View style={themeStyle.pane}>
								{detail ? (
									detail.unit_conditions.length === 0 ? (
										<EmptyState
											icon={MagnifyingGlassIcon}
											title="No condition notes shared yet"
											message="Your landlord chooses which condition notes you can see."
										/>
									) : (
										<ListGroup title="Condition of the unit">
											{detail.unit_conditions.map((note) => (
												<ListRow
													key={note.id}
													title={note.title}
													subtitle={[
														note.description,
														`Checked ${TimeHelper.formatDate(note.observed_at)}`
													]
														.filter(Boolean)
														.join('\n')}
													trailing={
														waitingIds.includes(note.id) ? (
															<StatusPill label="Waiting for an admin" tone="warning" />
														) : current ? (
															<Button
																label="Correct"
																variant="quiet"
																buttonStyle={themeStyle.smallAction}
																onPress={() => setCorrecting(note)}
															/>
														) : undefined
													}
												/>
											))}
										</ListGroup>
									)
								) : null}

								{extras && (extras.reported.length > 0 || current) ? (
									<View style={themeStyle.stack}>
										<SectionTitle
											title="Conditions you reported"
											actionLabel={current ? 'Report a condition' : undefined}
											onAction={current ? () => setDialog('condition') : undefined}
										/>
										{extras.reported.length === 0 ? (
											<Text style={themeStyle.note}>
												Photos and notes you send your landlord about the state of the place appear
												here.
											</Text>
										) : (
											<ListGroup>
												{extras.reported.map((report) => {
													const status =
														EvidenceStatus[report.status] ?? EvidenceStatus.PENDING_REVIEW;
													return (
														<ListRow
															key={report.id}
															title={report.title}
															subtitle={[
																`Seen ${TimeHelper.formatDate(report.observed_at)}`,
																report.rejection_reason,
																report.admin_reason
															]
																.filter(Boolean)
																.join('\n')}
															trailing={<StatusPill {...status} />}
															onPress={() => setOpenReport(report.id)}
														/>
													);
												})}
											</ListGroup>
										)}
									</View>
								) : null}

								{extras && extras.requests.length > 0 ? (
									<ListGroup title="Your requests">
										{extras.requests.map((request) => {
											const status = RequestStatus[request.status] ?? RequestStatus.PENDING_REVIEW;
											return (
												<ListRow
													key={request.key}
													title={request.heading}
													subtitle={[request.detail, request.admin_reason]
														.filter(Boolean)
														.join('\n')}
													trailing={
														request.status === 'PENDING_REVIEW' ? (
															<Button
																label="Withdraw"
																variant="quiet"
																buttonStyle={themeStyle.smallAction}
																onPress={() => withdrawRequest(request)}
															/>
														) : (
															<StatusPill {...status} />
														)
													}
												/>
											);
										})}
									</ListGroup>
								) : null}
							</View>
						) : null}
					</View>
				))}
			</Animated.ScrollView>

			{correcting ? (
				<RequestSheet
					title={`Ask for a correction to ${correcting.title}`}
					intro="An admin decides whether the note changes."
					submitLabel="Send request"
					fields={[
						{
							key: 'what_is_incorrect',
							label: 'What is incorrect',
							missing: 'Say what is incorrect.'
						},
						{
							key: 'proposed_replacement',
							label: 'Corrected wording',
							initial: correcting.description ?? '',
							missing: 'Write the corrected wording.'
						},
						{
							key: 'why_change_needed',
							label: 'Why it needs changing',
							missing: 'Say why it needs changing.'
						}
					]}
					onSubmit={(values) =>
						handleRequestCorrection(tenancyId, {
							record_id: correcting.id,
							what_is_incorrect: values.what_is_incorrect,
							proposed_replacement: values.proposed_replacement,
							why_change_needed: values.why_change_needed
						})
					}
					onClose={() => setCorrecting(null)}
				/>
			) : null}
			{openedReport ? (
				<EvidenceSheet
					tenancyId={tenancyId}
					report={openedReport}
					canReport={current}
					waiting={waitingIds.includes(openedReport.record_id)}
					onClose={() => setOpenReport(null)}
				/>
			) : null}

			{dialog === 'issue' ? (
				<ReportIssueSheet tenancyId={tenancyId} onClose={() => setDialog(null)} />
			) : null}
			{dialog === 'condition' ? (
				<ReportConditionSheet tenancyId={tenancyId} onClose={() => setDialog(null)} />
			) : null}

			<View style={themeStyle.end} />
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		homeOverview: { gap: 6, paddingHorizontal: 4 },
		eyebrow: {
			...Type.caption,
			color: color.TextTertiary,
			fontWeight: '600',
			letterSpacing: 1
		},
		homeTitle: { ...Type.title, color: color.Text },
		homeMeta: { ...Type.callout, color: color.Primary, fontWeight: '600' },
		address: { ...Type.body, color: color.Text },
		description: { ...Type.callout, color: color.TextSecondary, marginTop: 4 },
		landlord: { ...Type.footnote, color: color.TextSecondary, marginTop: 6 },
		agreement: {
			gap: 14,
			padding: 18,
			backgroundColor: color.SurfaceMuted,
			borderRadius: Radius.card,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		agreementGrid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
		agreementFact: { width: '50%', gap: 3 },
		factLabel: {
			...Type.caption,
			color: color.TextTertiary,
			fontWeight: '600',
			letterSpacing: 0.8
		},
		factValue: { ...Type.callout, color: color.Text },
		rent: { ...Type.callout, color: color.Primary, fontWeight: '600' },
		reference: { ...Type.footnote, color: color.TextSecondary },
		end: { height: 4 },
		pager: { marginHorizontal: -Space.screen },
		page: { paddingHorizontal: Space.screen },
		pane: { gap: Space.section },
		smallAction: { height: 36, paddingHorizontal: 12 },
		stack: { gap: 12 },
		note: { ...Type.callout, color: color.TextSecondary }
	});
