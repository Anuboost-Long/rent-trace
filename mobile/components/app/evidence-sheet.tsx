import { ReportedCondition } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import {
	handleEscalateEvidence,
	handleRequestCorrection,
	handleRequestRemoval,
	handleWithdrawEvidence
} from '@/api/services/tenancy/request-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import { Confirm } from '@/components/common/confirm';
import FadingScroll from '@/components/common/fading-scroll';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import RemoteImage from '@/components/common/remote-image';
import StatusPill from '@/components/common/status-pill';
import { evidenceStatusFor } from '@/constants/resources/tenancy-detail-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import EvidenceReplySheet from './evidence-reply-sheet';
import PhotoViewer from './photo-viewer';
import RequestSheet from './request-sheet';

type EvidenceSheetProp = {
	tenancyId: number;
	report: ReportedCondition;
	canReport: boolean;
	waiting: boolean;
	onClose: () => void;
};

type Mode = 'detail' | 'reply' | 'escalate' | 'correction' | 'removal';

const canEscalate = (report: ReportedCondition) =>
	report.status === 'EXPIRED' || (report.status === 'DISPUTED' && report.escalated_at === null);
const canAskToRemove = (report: ReportedCondition) =>
	['APPROVED', 'REJECTED', 'CANCELLED'].includes(report.status);

export default function EvidenceSheet({
	tenancyId,
	report,
	canReport,
	waiting,
	onClose
}: Readonly<EvidenceSheetProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [mode, setMode] = useState<Mode>('detail');
	const [viewing, setViewing] = useState<number | null>(null);
	const status = evidenceStatusFor(report);
	const photoUrl = (photoId: number) => EndPoints.evidence_photo(tenancyId, photoId);

	const withdraw = () =>
		Confirm.show({
			title: 'Withdraw this report?',
			message: 'Your landlord will no longer see it for review.',
			confirmLabel: 'Withdraw',
			tone: 'danger',
			onConfirm: async () => {
				await handleWithdrawEvidence(tenancyId, report.id);
				onClose();
			}
		});

	if (mode === 'reply') {
		return <EvidenceReplySheet tenancyId={tenancyId} report={report} onClose={onClose} />;
	}
	if (mode === 'correction') {
		return (
			<RequestSheet
				title={`Ask for a correction to ${report.title}`}
				intro="An admin decides whether the report changes."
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
						initial: report.description ?? '',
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
						record_id: report.record_id,
						what_is_incorrect: values.what_is_incorrect,
						proposed_replacement: values.proposed_replacement,
						why_change_needed: values.why_change_needed
					})
				}
				onClose={onClose}
			/>
		);
	}
	if (mode === 'escalate') {
		return (
			<RequestSheet
				title="Ask an admin to decide"
				intro="An admin reviews the report and decides."
				submitLabel="Ask an admin"
				fields={[
					{
						key: 'reason',
						label: 'Why should an admin decide?',
						missing: 'Say why an admin should decide.'
					}
				]}
				onSubmit={(values) => handleEscalateEvidence(tenancyId, report.id, values.reason)}
				onClose={onClose}
			/>
		);
	}
	if (mode === 'removal') {
		return (
			<RequestSheet
				title={`Ask to remove ${report.title}`}
				intro="An admin decides. If approved, the report and its photos are hidden."
				submitLabel="Ask for removal"
				tone="danger"
				fields={[
					{
						key: 'reason',
						label: 'Why it should be removed',
						missing: 'Say why it should be removed.'
					}
				]}
				onSubmit={(values) => handleRequestRemoval(tenancyId, report.record_id, values.reason)}
				onClose={onClose}
			/>
		);
	}

	return (
		<BottomSheet
			visible
			title={report.title}
			onClose={onClose}
			footer={
				<View style={themeStyle.actions}>
					{report.status === 'NEEDS_INFORMATION' ? (
						<Button
							label={report.escalated_at ? 'Reply to the admin' : 'Reply'}
							onPress={() => setMode('reply')}
						/>
					) : null}
					{['PENDING_REVIEW', 'NEEDS_INFORMATION'].includes(report.status) ? (
						<Button label="Withdraw report" variant="quiet" onPress={withdraw} />
					) : null}
					{canEscalate(report) ? (
						<Button
							label="Ask an admin to decide"
							variant="tonal"
							onPress={() => setMode('escalate')}
						/>
					) : null}
					{canReport && canAskToRemove(report) ? (
						waiting ? (
							<Text style={themeStyle.note}>Waiting for an admin</Text>
						) : (
							<>
								{report.status === 'APPROVED' ? (
									<Button
										label="Ask for a correction"
										variant="quiet"
										onPress={() => setMode('correction')}
									/>
								) : null}
								<Button label="Ask to remove" variant="quiet" onPress={() => setMode('removal')} />
							</>
						)
					) : null}
				</View>
			}
		>
			<View style={themeStyle.head}>
				<StatusPill {...status} />
				<Text style={themeStyle.note}>{`Seen ${TimeHelper.formatDate(report.observed_at)}`}</Text>
			</View>
			{report.description ? <Text style={themeStyle.body}>{report.description}</Text> : null}
			{report.rejection_reason ? (
				<Text style={themeStyle.note}>{`Landlord: ${report.rejection_reason}`}</Text>
			) : null}
			{report.admin_reason ? (
				<Text style={themeStyle.note}>{`Admin: ${report.admin_reason}`}</Text>
			) : null}

			{report.photos.length > 0 ? (
				<FadingScroll>
					{report.photos.map((photo, index) => (
						<Touchable
							key={photo.id}
							accessibilityLabel={`Photo ${index + 1}`}
							feedback="scale"
							onPress={() => setViewing(index)}
						>
							<RemoteImage uri={photoUrl(photo.id)} authorized style={themeStyle.photo} />
						</Touchable>
					))}
				</FadingScroll>
			) : null}

			{report.information_thread.length > 0 ? (
				<ListGroup title="Questions and answers">
					{report.information_thread.map((message) => (
						<ListRow
							key={`${message.kind}-${message.at}`}
							title={message.kind === 'QUESTION' ? `${message.by} asked` : `${message.by} replied`}
							subtitle={`${message.text}\n${TimeHelper.formatDate(message.at)}, ${TimeHelper.formatTime(message.at)}`}
						/>
					))}
				</ListGroup>
			) : null}

			{viewing !== null ? (
				<PhotoViewer
					photos={report.photos.map((photo) => ({
						id: photo.id,
						caption: null
					}))}
					startAt={viewing}
					title={report.title}
					urlFor={photoUrl}
					authorized
					onClose={() => setViewing(null)}
				/>
			) : null}
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		actions: { gap: 6 },
		head: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			gap: 12
		},
		body: { ...Type.body, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary, textAlign: 'center' },
		photo: { width: 96, height: 96, borderRadius: 16 }
	});
