import { Paper, PaperConfirmation, PaperVersion } from '@/@types/records/type';
import { EndPoints } from '@/api/api-config';
import { isException } from '@/api/api-helper';
import { handleConfirmPaper, handleFlagPaper } from '@/api/services/tenancy/extra-action';
import {
	handleAnswerAdminAboutPaper,
	handleEscalatePaper
} from '@/api/services/tenancy/file-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import { Alert } from '@/components/common/alert';
import Banner from '@/components/common/banner';
import FileThumb from '@/components/common/file-thumb';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import StatusPill, { PillTone } from '@/components/common/status-pill';
import LabelInput from '@/components/input/label-input';
import { Permission } from '@/constants/permissions';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { fileSize, openProtectedFile } from '@/utils/file-helper';
import { adminDecisionDetail, adminDecisionSummary } from '@/utils/paper-decision';
import { TimeHelper } from '@/utils/time-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PaperFormSheet from './paper-form-sheet';

export const PaperStatus: Record<
	NonNullable<PaperConfirmation>,
	{ label: string; tone: PillTone }
> = {
	WAITING: { label: 'Needs your answer', tone: 'warning' },
	CONFIRMED: { label: 'Confirmed', tone: 'success' },
	FLAGGED: { label: 'Flagged', tone: 'danger' },
	EXPIRED: { label: 'Expired', tone: 'neutral' },
	ESCALATED: { label: 'With an admin', tone: 'primary' },
	INFORMATION_REQUESTED: { label: 'An admin asked for more', tone: 'warning' },
	SUPERSEDED: { label: 'Replaced', tone: 'neutral' }
};

type PaperListProp = {
	papers: Paper[];
	tenancyId: number;
	title?: string;
	canUpload?: boolean;
	/** When set, uploads become receipts for this repair. */
	issueId?: number;
	uploadLabel?: string;
	emptyText?: string;
	onChanged?: () => void;
};

type Dialog =
	| { kind: 'detail'; paperId: number }
	| {
			kind: 'reason';
			paperId: number;
			versionId: number;
			mode: 'flag' | 'escalate' | 'answer';
	  }
	| { kind: 'version'; paper: Paper }
	| { kind: 'upload' };

const latestVersion = (paper: Paper) =>
	paper.versions.find((version) => version.id === paper.current_version_id) ?? paper.versions[0];

const REASON_COPY = {
	flag: {
		title: 'Flag this paper',
		label: 'What is wrong with it?',
		action: 'Flag paper',
		empty: 'Say what is wrong with it.'
	},
	answer: {
		title: 'Reply to the admin',
		label: 'Your reply',
		action: 'Send reply',
		empty: 'Write your reply.'
	},
	escalate: {
		title: 'Ask an admin to decide',
		label: 'Why should an admin decide?',
		action: 'Ask an admin',
		empty: 'Say why an admin should decide.'
	}
};

export default function PaperList({
	papers,
	tenancyId,
	title,
	canUpload = false,
	issueId,
	uploadLabel = 'Upload a paper',
	emptyText = 'Papers about this tenancy appear here. You can upload a notice or a receipt.',
	onChanged
}: Readonly<PaperListProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const { profile } = useSession();
	const mayConfirm = usePermission().can(Permission.DocumentConfirm);
	const [dialog, setDialog] = useState<Dialog | null>(null);
	const [reason, setReason] = useState('');
	const [error, setError] = useState('');

	const close = () => {
		setDialog(null);
		setReason('');
		setError('');
	};

	const run = async (action: Promise<unknown>) => {
		setError('');
		const result = await action;
		if (result && isException(result as never)) {
			setError(ErrorMessage(result as never).title);
			return false;
		}
		onChanged?.();
		return true;
	};

	const openFile = async (fileId: number, name: string) => {
		try {
			await openProtectedFile(EndPoints.paper_file(tenancyId, fileId), name);
		} catch {
			Alert.show('The file could not be opened', 'Check your connection and try again.');
		}
	};

	const submitReason = async () => {
		if (dialog?.kind !== 'reason') return;
		if (!reason.trim()) return setError(REASON_COPY[dialog.mode].empty);
		const action =
			dialog.mode === 'flag'
				? handleFlagPaper(tenancyId, dialog.versionId, reason.trim())
				: dialog.mode === 'answer'
					? handleAnswerAdminAboutPaper(tenancyId, dialog.versionId, reason.trim())
					: handleEscalatePaper(tenancyId, dialog.versionId, reason.trim());
		if (await run(action)) close();
	};

	const paper =
		dialog && 'paperId' in dialog ? papers.find((item) => item.id === dialog.paperId) : null;
	const latest = paper ? latestVersion(paper) : null;
	const stuck = latest?.confirmation === 'FLAGGED' || latest?.confirmation === 'EXPIRED';
	const mine = paper !== null && paper !== undefined && paper.created_by_id === profile?.id;

	const versionRows = (version: PaperVersion) => (
		<ListGroup
			key={version.id}
			title={`Version ${version.version_no}`}
			footer={[
				`${TimeHelper.formatDate(version.uploaded_at)} · ${version.uploaded_by_name}`,
				version.document_date ? `Dated ${TimeHelper.formatDate(version.document_date)}` : null,
				version.description,
				version.flag_reason ? `Flagged: ${version.flag_reason}` : null,
				adminDecisionDetail(version)
			]
				.filter(Boolean)
				.join('\n')}
		>
			{version.files.map((file) => (
				<ListRow
					key={file.id}
					leading={
						<FileThumb
							mimeType={file.mime_type}
							remoteUrl={EndPoints.paper_file(tenancyId, file.id)}
						/>
					}
					title={file.name}
					subtitle={`${fileSize(file.size_bytes)} · Tap to open`}
					titleLines={1}
					onPress={() => openFile(file.id, file.name)}
					trailing={
						version.confirmation ? <StatusPill {...PaperStatus[version.confirmation]} /> : undefined
					}
				/>
			))}
		</ListGroup>
	);

	return (
		<View style={themeStyle.stack}>
			<SectionTitle
				title={title ?? `${papers.length} paper${papers.length === 1 ? '' : 's'}`}
				actionLabel={canUpload ? uploadLabel : undefined}
				onAction={canUpload ? () => setDialog({ kind: 'upload' }) : undefined}
			/>
			{error && !dialog ? <Banner title={error} /> : null}
			{papers.length === 0 ? (
				<Text style={themeStyle.empty}>{emptyText}</Text>
			) : (
				<ListGroup>
					{papers.map((item) => {
						const version = latestVersion(item);
						const status = version.confirmation ? PaperStatus[version.confirmation] : null;
						return (
							<ListRow
								key={item.id}
								leading={
									<FileThumb
										mimeType={version.files[0]?.mime_type ?? 'application/octet-stream'}
										remoteUrl={
											version.files[0]
												? EndPoints.paper_file(tenancyId, version.files[0].id)
												: undefined
										}
									/>
								}
								title={version.title}
								subtitle={`Version ${version.version_no} · ${TimeHelper.formatDate(version.uploaded_at)}\nFrom ${version.uploaded_by_name} · ${version.files.length} file${version.files.length === 1 ? '' : 's'}${adminDecisionSummary(version) ? `\n${adminDecisionSummary(version)}` : ''}`}
								trailing={status ? <StatusPill {...status} /> : undefined}
								onPress={() => setDialog({ kind: 'detail', paperId: item.id })}
							/>
						);
					})}
				</ListGroup>
			)}

			{dialog?.kind === 'detail' && paper && latest ? (
				<BottomSheet
					visible
					title={latest.title}
					onClose={close}
					footer={
						<View style={themeStyle.actions}>
							{error ? <Banner title={error} /> : null}
							{latest.confirmation === 'WAITING' && mayConfirm ? (
								<>
									<Button
										label="Confirm"
										onPress={async () => {
											if (await run(handleConfirmPaper(tenancyId, latest.id))) close();
										}}
									/>
									<Button
										label="Flag a problem"
										variant="tonal"
										onPress={() =>
											setDialog({
												kind: 'reason',
												paperId: paper.id,
												versionId: latest.id,
												mode: 'flag'
											})
										}
									/>
								</>
							) : null}
							{latest.confirmation === 'INFORMATION_REQUESTED' ? (
								<Button
									label="Reply to the admin"
									onPress={() =>
										setDialog({
											kind: 'reason',
											paperId: paper.id,
											versionId: latest.id,
											mode: 'answer'
										})
									}
								/>
							) : null}
							{stuck ? (
								<Button
									label="Ask an admin to decide"
									variant="tonal"
									onPress={() =>
										setDialog({
											kind: 'reason',
											paperId: paper.id,
											versionId: latest.id,
											mode: 'escalate'
										})
									}
								/>
							) : null}
							{mine && canUpload ? (
								<Button
									label="Add a new version"
									variant="quiet"
									onPress={() => setDialog({ kind: 'version', paper })}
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
					{[...paper.versions].sort((a, b) => b.version_no - a.version_no).map(versionRows)}
				</BottomSheet>
			) : null}

			{dialog?.kind === 'reason' ? (
				<BottomSheet
					visible
					title={REASON_COPY[dialog.mode].title}
					onClose={close}
					footer={
						<Button
							label={REASON_COPY[dialog.mode].action}
							variant={dialog.mode === 'flag' ? 'danger' : 'primary'}
							onPress={submitReason}
						/>
					}
				>
					{error ? <Banner title={error} /> : null}
					{dialog.mode === 'answer' && latest ? (
						<Text style={themeStyle.empty}>
							{latest.information_thread.findLast((message) => message.kind === 'QUESTION')?.text ??
								'An admin asked for more information.'}
						</Text>
					) : null}
					<LabelInput
						label={REASON_COPY[dialog.mode].label}
						value={reason}
						onChangeText={setReason}
						isMultiline
					/>
				</BottomSheet>
			) : null}

			{dialog?.kind === 'upload' ? (
				<PaperFormSheet
					issueId={issueId}
					tenancyId={tenancyId}
					onClose={() => {
						close();
						onChanged?.();
					}}
				/>
			) : null}
			{dialog?.kind === 'version' ? (
				<PaperFormSheet
					tenancyId={tenancyId}
					documentId={dialog.paper.id}
					initialTitle={latestVersion(dialog.paper).title}
					onClose={() => {
						close();
						onChanged?.();
					}}
				/>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 12 },
		actions: { gap: 8 },
		empty: { ...Type.callout, color: color.TextSecondary }
	});
