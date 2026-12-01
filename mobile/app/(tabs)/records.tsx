import { LandlordEvidence } from '@/@types/landlord/type';
import { handleGetLandlordEvidence } from '@/api/services/landlord/review-action';
import { handleClearRecords, handleGetRecords } from '@/api/services/records/action';
import { RecordsAtom } from '@/api/services/records/jotai';
import LoginGate from '@/components/app/login-gate';
import PaperList from '@/components/app/paper-list';
import ReportIssueSheet from '@/components/app/report-issue-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import TabSwitcher, { TabItem } from '@/components/common/tab-switcher';
import EvidenceReview from '@/components/landlord/evidence-review';
import RecordsSummary from '@/components/records/records-summary';
import RepairCard from '@/components/records/repair-card';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import { ScreenRoutes } from '@/constants/screen';
import useAppData from '@/hooks/useAppData';
import usePermission from '@/hooks/usePermission';
import useSession from '@/hooks/useSession';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { ClipboardTextIcon, WrenchIcon } from 'phosphor-react-native';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

type Section = 'maintenance' | 'papers' | 'condition' | 'reports';

const LANDLORD_SECTIONS: TabItem<Section>[] = [
	{ value: 'maintenance', label: 'Maintenance' },
	{ value: 'reports', label: 'Reports' }
];

const SECTIONS: TabItem<Section>[] = [
	{ value: 'maintenance', label: 'Maintenance' },
	{ value: 'papers', label: 'Papers' },
	{ value: 'condition', label: 'Condition' }
];

const ISSUE_FILTERS = [
	{ value: '', label: 'All' },
	{ value: 'REPORTED', label: 'Reported' },
	{ value: 'ACKNOWLEDGED', label: 'Acknowledged' },
	{ value: 'IN_PROGRESS', label: 'In progress' },
	{ value: 'CLOSED', label: 'Closed' }
];

export default function RecordsScreen() {
	const { isAuthenticated, isTenant, isLandlord } = useSession();
	const [reports, setReports] = useState<LandlordEvidence[]>([]);
	const { tenancy } = useAppData(isTenant);
	const records = useAtomValue(RecordsAtom);
	const [section, setSection] = useState<Section>('maintenance');
	const [reporting, setReporting] = useState(false);
	const [issueFilter, setIssueFilter] = useState('');
	const { can } = usePermission();
	const selected = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const detail = tenancy.detail?.id === selected?.id ? tenancy.detail : null;
	const tenancyId = isTenant ? (selected?.id ?? null) : null;
	const firstLoad =
		records.loading && records.maintenance.length === 0 && records.papers.length === 0;
	const active = isTenant || isLandlord ? section : 'maintenance';
	const loadReports = async () => setReports(await handleGetLandlordEvidence());
	useEffect(() => {
		if (isLandlord) void handleGetLandlordEvidence().then(setReports);
	}, [isLandlord]);
	const shownIssues = issueFilter
		? records.maintenance.filter((issue) => issue.status === issueFilter)
		: records.maintenance;
	const openIssues = shownIssues.filter((issue) => issue.status !== 'CLOSED');
	const closedIssues = shownIssues.filter((issue) => issue.status === 'CLOSED');
	const openCount = records.maintenance.filter((issue) => issue.status !== 'CLOSED').length;
	const inProgressCount = records.maintenance.filter(
		(issue) => issue.status === 'IN_PROGRESS'
	).length;
	const openIssue = (id: number) =>
		NavigationHelper.push({ pathname: ScreenRoutes.Main.issue(id) });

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
		<Container underTabBar onRefresh={refresh} refreshing={records.loading && !firstLoad}>
			{isLandlord ? (
				<TabSwitcher
					label="Records"
					tabs={LANDLORD_SECTIONS}
					value={section}
					onChange={setSection}
				/>
			) : null}
			{isTenant ? (
				<TabSwitcher label="Records" tabs={SECTIONS} value={section} onChange={setSection} />
			) : null}
			{records.error ? (
				<Banner title={records.error} actionLabel="Try again" onAction={refresh} />
			) : null}
			{firstLoad ? <SkeletonBlock height={220} radius={Radius.card} /> : null}

			{isTenant &&
			active === 'maintenance' &&
			selected?.is_current &&
			can(Permission.MaintenanceReport) ? (
				<Button
					label="Report an issue"
					variant="tonal"
					icon={WrenchIcon}
					onPress={() => setReporting(true)}
				/>
			) : null}

			{!firstLoad && active === 'maintenance' && records.maintenance.length > 0 ? (
				<RecordsSummary
					tiles={[
						{ label: 'Open', value: openCount, tone: 'warning' },
						{ label: 'In progress', value: inProgressCount, tone: 'primary' },
						{
							label: 'Closed',
							value: records.maintenance.length - openCount,
							tone: 'success'
						}
					]}
				/>
			) : null}

			{active === 'maintenance' && records.maintenance.length > 5 ? (
				<FadingScroll>
					{ISSUE_FILTERS.map((item) => (
						<Chip
							key={item.value || 'all'}
							label={item.label}
							selected={issueFilter === item.value}
							onPress={() => setIssueFilter(item.value)}
						/>
					))}
				</FadingScroll>
			) : null}

			{!firstLoad && active === 'maintenance' ? (
				records.maintenance.length === 0 ? (
					<EmptyState
						icon={WrenchIcon}
						title="No repairs reported"
						message="Repairs that are reported on your home appear here with their progress."
					/>
				) : (
					<>
						{openIssues.length > 0 ? (
							<View style={{ gap: 10 }}>
								<SectionTitle title="Needs action" />
								{openIssues.map((issue) => (
									<RepairCard key={issue.id} issue={issue} onPress={() => openIssue(issue.id)} />
								))}
							</View>
						) : null}
						{closedIssues.length > 0 ? (
							<View style={{ gap: 10 }}>
								<SectionTitle title="Closed" />
								{closedIssues.map((issue) => (
									<RepairCard key={issue.id} issue={issue} onPress={() => openIssue(issue.id)} />
								))}
							</View>
						) : null}
					</>
				)
			) : null}

			{!firstLoad && active === 'papers' ? (
				<PaperList
					papers={records.papers}
					tenancyId={tenancyId ?? 0}
					canUpload={Boolean(selected?.is_current)}
					onChanged={() => void refresh()}
				/>
			) : null}

			{isLandlord && active === 'reports' ? (
				<EvidenceReview
					reports={reports}
					title={`${reports.length} report${reports.length === 1 ? '' : 's'}`}
					emptyText="Reports your tenants send about the state of a place appear here for you to review."
					onChanged={loadReports}
				/>
			) : null}

			{isTenant && active === 'condition' ? (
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
								subtitle={[note.description, `Checked ${TimeHelper.formatDate(note.observed_at)}`]
									.filter(Boolean)
									.join('\n')}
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
