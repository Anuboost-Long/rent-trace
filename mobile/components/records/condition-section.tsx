import { Condition } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import { handleGetTenancyExtras } from '@/api/services/tenancy/extra-action';
import { TenancyExtraAtom } from '@/api/services/tenancy/extra-jotai';
import EvidenceSheet from '@/components/app/evidence-sheet';
import ReportConditionSheet from '@/components/app/report-condition-sheet';
import Touchable from '@/components/button/touchable';
import EmptyState from '@/components/common/empty-state';
import IconTile from '@/components/common/icon-tile';
import RemoteImage from '@/components/common/remote-image';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import RecordsSummary from '@/components/records/records-summary';
import { Radius } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import { EvidenceStatus } from '@/constants/resources/tenancy-detail-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { CameraIcon, ClipboardTextIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const THUMBS_SHOWN = 3;

const photoCountLabel = (count: number) => {
	if (count === 0) return '';
	return ` · ${count} photo${count === 1 ? '' : 's'}`;
};

type ConditionSectionProp = {
	tenancyId: number;
	current: boolean;
	notes: Condition[];
};

export default function ConditionSection({
	tenancyId,
	current,
	notes
}: Readonly<ConditionSectionProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { can } = usePermission();
	const extra = useAtomValue(TenancyExtraAtom);
	const [reporting, setReporting] = useState(false);
	const [openReport, setOpenReport] = useState<number | null>(null);
	const reported = extra.tenancy_id === tenancyId ? extra.reported : [];
	const opened = reported.find((report) => report.id === openReport) ?? null;
	const waitingIds = (extra.tenancy_id === tenancyId ? extra.requests : [])
		.filter((request) => request.status === 'PENDING_REVIEW')
		.flatMap((request) => request.record_ids);
	const canReport = current && can(Permission.ReviewSubmit);
	const needAnswer = reported.filter((report) => report.status === 'NEEDS_INFORMATION').length;

	useEffect(() => {
		void handleGetTenancyExtras(tenancyId, current);
	}, [tenancyId, current]);

	const photoUrl = (photoId: number) => EndPoints.evidence_photo(tenancyId, photoId);

	return (
		<View style={themeStyle.stack}>
			<RecordsSummary
				tiles={[
					{ label: 'From your landlord', value: notes.length, tone: 'primary' },
					{ label: 'You reported', value: reported.length, tone: 'success' },
					{ label: 'Needs your reply', value: needAnswer, tone: 'warning' }
				]}
			/>

			<View style={themeStyle.stack}>
				<SectionTitle title="From your landlord" />
				{notes.length === 0 ? (
					<EmptyState
						icon={MagnifyingGlassIcon}
						title="No condition notes shared yet"
						message="Your landlord chooses which notes about the state of the place you can see."
					/>
				) : (
					notes.map((note) => (
						<View key={note.id} style={themeStyle.card}>
							<View style={themeStyle.cardHead}>
								<IconTile icon={ClipboardTextIcon} size={40} />
								<View style={themeStyle.cardTitleBlock}>
									<Text style={themeStyle.cardTitle}>{note.title}</Text>
									<Text style={themeStyle.meta}>
										Checked {TimeHelper.formatDate(note.observed_at)}
									</Text>
								</View>
							</View>
							<Text style={themeStyle.body}>
								{note.description || 'No further detail was added.'}
							</Text>
						</View>
					))
				)}
			</View>

			<View style={themeStyle.stack}>
				<SectionTitle
					title="Reported by you"
					actionLabel={canReport ? 'Report a condition' : undefined}
					onAction={canReport ? () => setReporting(true) : undefined}
				/>
				{reported.length === 0 ? (
					<EmptyState
						icon={CameraIcon}
						title="Nothing reported yet"
						message={
							canReport
								? 'Photos and notes about the state of the place go to your landlord. Tap Report a condition to send the first one.'
								: 'Photos and notes you send your landlord about the state of the place appear here.'
						}
					/>
				) : (
					reported.map((report) => {
						const status = EvidenceStatus[report.status] ?? EvidenceStatus.PENDING_REVIEW;
						const extraPhotos = report.photos.length - THUMBS_SHOWN;
						return (
							<Touchable
								key={report.id}
								onPress={() => setOpenReport(report.id)}
								accessibilityRole="button"
								accessibilityLabel={`${report.title}. ${status.label}`}
								style={themeStyle.card}
							>
								{report.photos.length > 0 ? (
									<View style={themeStyle.photoRow}>
										{report.photos.slice(0, THUMBS_SHOWN).map((photo) => (
											<RemoteImage
												key={photo.id}
												uri={photoUrl(photo.id)}
												authorized
												style={themeStyle.thumb}
											/>
										))}
										{extraPhotos > 0 ? (
											<View style={[themeStyle.thumb, themeStyle.moreThumb]}>
												<Text style={themeStyle.moreText}>+{extraPhotos}</Text>
											</View>
										) : null}
									</View>
								) : null}
								<View style={themeStyle.cardHead}>
									<View style={themeStyle.cardTitleBlock}>
										<Text style={themeStyle.cardTitle}>{report.title}</Text>
										<Text style={themeStyle.meta}>
											Seen {TimeHelper.formatDate(report.observed_at)}
											{photoCountLabel(report.photos.length)}
										</Text>
									</View>
									<StatusPill {...status} />
								</View>
								{report.description ? (
									<Text style={themeStyle.body} numberOfLines={3}>
										{report.description}
									</Text>
								) : null}
								{report.rejection_reason || report.admin_reason ? (
									<Text style={[themeStyle.body, { color: theme.colors.TextSecondary }]}>
										{[report.rejection_reason, report.admin_reason].filter(Boolean).join('\n')}
									</Text>
								) : null}
							</Touchable>
						);
					})
				)}
			</View>

			{reporting ? (
				<ReportConditionSheet tenancyId={tenancyId} onClose={() => setReporting(false)} />
			) : null}
			{opened ? (
				<EvidenceSheet
					tenancyId={tenancyId}
					report={opened}
					canReport={canReport}
					waiting={waitingIds.includes(opened.record_id)}
					onClose={() => setOpenReport(null)}
				/>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 12 },
		card: {
			gap: 12,
			padding: 16,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		cardHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		cardTitleBlock: { flex: 1, minWidth: 0, gap: 2 },
		cardTitle: { ...Type.headline, color: color.Text },
		meta: { ...Type.footnote, color: color.TextSecondary },
		body: { ...Type.callout, color: color.Text },
		photoRow: { flexDirection: 'row', gap: 8 },
		thumb: { flex: 1, aspectRatio: 1, borderRadius: Radius.control, overflow: 'hidden' },
		moreThumb: {
			backgroundColor: color.SurfaceMuted,
			alignItems: 'center',
			justifyContent: 'center'
		},
		moreText: { ...Type.headline, color: color.TextSecondary }
	});
