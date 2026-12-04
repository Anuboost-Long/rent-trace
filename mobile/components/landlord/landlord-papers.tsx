import { Paper, PaperConfirmation, PaperVersion } from '@/@types/records/type';
import { EndPoints } from '@/api/api-config';
import {
	handleAddLandlordVersion,
	handleAnswerAdminAboutLandlordPaper,
	handleEscalateLandlordPaper,
	handleGetUnitPapers,
	handlePublishPaper
} from '@/api/services/landlord/paper-action';
import PaperFormSheet from '@/components/app/paper-form-sheet';
import RequestSheet from '@/components/app/request-sheet';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import { Alert } from '@/components/common/alert';
import FileThumb from '@/components/common/file-thumb';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import StatusPill, { PillTone } from '@/components/common/status-pill';
import { Type } from '@/constants/typography';
import useThemeStyle from '@/hooks/useThemeStyle';
import { fileSize, openProtectedFile } from '@/utils/file-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

const STATUS: Record<NonNullable<PaperConfirmation>, { label: string; tone: PillTone }> = {
	WAITING: { label: 'Waiting for the tenant', tone: 'warning' },
	CONFIRMED: { label: 'Confirmed', tone: 'success' },
	FLAGGED: { label: 'Flagged by the tenant', tone: 'danger' },
	EXPIRED: { label: 'Expired, no answer in 14 days', tone: 'neutral' },
	ESCALATED: { label: 'With an admin', tone: 'primary' },
	INFORMATION_REQUESTED: { label: 'An admin asked for more', tone: 'warning' },
	SUPERSEDED: { label: 'Replaced', tone: 'neutral' }
};

const TYPES = [
	{ value: 'TENANCY_AGREEMENT', label: 'Tenancy agreement' },
	{ value: 'CONDITION_REPORT', label: 'Condition report' },
	{ value: 'NOTICE', label: 'Notice' },
	{ value: 'RECEIPT', label: 'Receipt' },
	{ value: 'OTHER', label: 'Other paper' }
];

type Dialog =
	{ kind: 'detail' | 'version' | 'escalate' | 'answer'; paper: Paper } | { kind: 'publish' } | null;

const latestOf = (paper: Paper) =>
	paper.versions.find((version) => version.id === paper.current_version_id) ?? paper.versions[0];

type LandlordPapersProp = {
	unitId: number;
	tenancyId: number;
	canPublish: boolean;
	/** Shows and adds only the receipts for this repair. */
	issueId?: number;
};

export default function LandlordPapers({
	unitId,
	tenancyId,
	canPublish,
	issueId
}: Readonly<LandlordPapersProp>) {
	const { themeStyle } = useThemeStyle((color) => ({
		note: { ...Type.callout, color: color.TextSecondary }
	}));
	const [papers, setPapers] = useState<Paper[]>([]);
	const [dialog, setDialog] = useState<Dialog>(null);
	const [version, setVersion] = useState(0);

	useEffect(() => {
		void handleGetUnitPapers(unitId).then((all) =>
			setPapers(issueId ? all.filter((paper) => paper.maintenance_issue_id === issueId) : all)
		);
	}, [unitId, version, issueId]);

	const reload = () => setVersion((value) => value + 1);
	const close = () => setDialog(null);

	const openFile = async (fileId: number, name: string) => {
		try {
			await openProtectedFile(EndPoints.landlord_document_file(fileId), name);
		} catch {
			Alert.show('The file could not be opened', 'Check your connection and try again.');
		}
	};

	const versionBlock = (entry: PaperVersion) => (
		<ListGroup
			key={entry.id}
			title={`Version ${entry.version_no}`}
			footer={[
				`${TimeHelper.formatDate(entry.uploaded_at)} · ${entry.uploaded_by_name}`,
				entry.document_date ? `Dated ${TimeHelper.formatDate(entry.document_date)}` : null,
				entry.description,
				entry.flag_reason ? `Flagged: ${entry.flag_reason}` : null
			]
				.filter(Boolean)
				.join('\n')}
		>
			{entry.files.map((file) => (
				<ListRow
					key={file.id}
					leading={
						<FileThumb
							mimeType={file.mime_type}
							remoteUrl={EndPoints.landlord_document_file(file.id)}
						/>
					}
					title={file.name}
					subtitle={`${fileSize(file.size_bytes)} · Tap to open`}
					titleLines={1}
					onPress={() => openFile(file.id, file.name)}
					trailing={entry.confirmation ? <StatusPill {...STATUS[entry.confirmation]} /> : undefined}
				/>
			))}
		</ListGroup>
	);

	const paper =
		dialog && 'paper' in dialog
			? (papers.find((item) => item.id === dialog.paper.id) ?? dialog.paper)
			: null;
	const latest = paper ? latestOf(paper) : null;
	const stuck = latest?.confirmation === 'FLAGGED' || latest?.confirmation === 'EXPIRED';

	return (
		<View style={{ gap: 12 }}>
			<SectionTitle
				title={issueId ? 'Receipts' : 'Papers'}
				actionLabel={canPublish ? (issueId ? 'Add a receipt' : 'Publish a paper') : undefined}
				onAction={canPublish ? () => setDialog({ kind: 'publish' }) : undefined}
			/>
			{papers.length === 0 ? (
				<Text style={themeStyle.note}>
					{issueId
						? 'Receipts for this repair appear here.'
						: 'Publish the tenancy agreement, notices and receipts here. Tenants see them on their tenancy.'}
				</Text>
			) : (
				<ListGroup>
					{papers.map((item) => {
						const entry = latestOf(item);
						const status = entry.confirmation ? STATUS[entry.confirmation] : null;
						return (
							<ListRow
								key={item.id}
								leading={
									<FileThumb
										mimeType={entry.files[0]?.mime_type ?? 'application/octet-stream'}
										remoteUrl={
											entry.files[0]
												? EndPoints.landlord_document_file(entry.files[0].id)
												: undefined
										}
									/>
								}
								title={entry.title}
								subtitle={`Version ${entry.version_no} · ${TimeHelper.formatDate(entry.uploaded_at)}\nFrom ${entry.uploaded_by_name}`}
								trailing={status ? <StatusPill {...status} /> : undefined}
								onPress={() => setDialog({ kind: 'detail', paper: item })}
							/>
						);
					})}
				</ListGroup>
			)}

			{dialog?.kind === 'publish' ? (
				<PaperFormSheet
					tenancyId={tenancyId}
					typeOptions={TYPES}
					issueId={issueId}
					submitter={(fields, file) =>
						handlePublishPaper(
							unitId,
							tenancyId,
							issueId
								? {
										...fields,
										document_type: 'RECEIPT',
										maintenance_issue_id: String(issueId)
									}
								: fields,
							file
						)
					}
					onClose={() => {
						close();
						reload();
					}}
				/>
			) : null}
			{dialog?.kind === 'version' && paper ? (
				<PaperFormSheet
					tenancyId={tenancyId}
					documentId={paper.id}
					initialTitle={latestOf(paper).title}
					submitter={(fields, file) => handleAddLandlordVersion(paper.id, fields, file)}
					onClose={() => {
						close();
						reload();
					}}
				/>
			) : null}
			{dialog?.kind === 'escalate' && paper && latest ? (
				<RequestSheet
					title="Ask an admin to decide"
					intro="An admin reviews the paper and the tenant's answer."
					submitLabel="Ask an admin"
					fields={[
						{
							key: 'reason',
							label: 'Why should an admin decide?',
							missing: 'Say why an admin should decide.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleEscalateLandlordPaper(paper.id, latest.id, values.reason);
						if (!result) reload();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{dialog?.kind === 'answer' && paper && latest ? (
				<RequestSheet
					title="Reply to the admin"
					intro={
						latest.information_thread.findLast((message) => message.kind === 'QUESTION')?.text ??
						'An admin asked for more information.'
					}
					submitLabel="Send reply"
					fields={[{ key: 'message', label: 'Your reply', missing: 'Write your reply.' }]}
					onSubmit={async (values) => {
						const result = await handleAnswerAdminAboutLandlordPaper(
							paper.id,
							latest.id,
							values.message
						);
						if (!result) reload();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{dialog?.kind === 'detail' && paper && latest ? (
				<BottomSheet
					visible
					title={latest.title}
					onClose={close}
					footer={
						<View style={{ gap: 6 }}>
							{canPublish ? (
								<Button
									label="Add a new version"
									onPress={() => setDialog({ kind: 'version', paper })}
								/>
							) : null}
							{latest.confirmation === 'INFORMATION_REQUESTED' ? (
								<Button
									label="Reply to the admin"
									onPress={() => setDialog({ kind: 'answer', paper })}
								/>
							) : null}
							{stuck ? (
								<Button
									label="Ask an admin to decide"
									variant="tonal"
									onPress={() => setDialog({ kind: 'escalate', paper })}
								/>
							) : null}
						</View>
					}
				>
					{latest.information_thread.length > 0 ? (
						<ListGroup title="Questions and answers">
							{latest.information_thread.map((message) => (
								<ListRow
									key={`${message.kind}-${message.at}`}
									title={
										message.kind === 'QUESTION' ? `${message.by} asked` : `${message.by} replied`
									}
									subtitle={`${message.text}\n${TimeHelper.formatDate(message.at)}, ${TimeHelper.formatTime(message.at)}`}
								/>
							))}
						</ListGroup>
					) : null}
					{[...paper.versions].sort((a, b) => b.version_no - a.version_no).map(versionBlock)}
				</BottomSheet>
			) : null}
		</View>
	);
}
