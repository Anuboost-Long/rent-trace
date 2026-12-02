import { LandlordEvidence } from '@/@types/landlord/type';
import { ChangeRequest } from '@/@types/tenancy/type';
import { EndPoints } from '@/api/api-config';
import { isException } from '@/api/api-helper';
import {
	handleApproveEvidence,
	handleAnswerAdminQuestion,
	handleAskForInformation,
	handleAskLandlordCorrection,
	handleAskLandlordRemoval,
	handleEscalateLandlordEvidence,
	handleRejectEvidence,
	handleWithdrawLandlordRequest,
	landlordStatusFor
} from '@/api/services/landlord/review-action';
import PhotoViewer from '@/components/app/photo-viewer';
import RequestSheet from '@/components/app/request-sheet';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import FadingScroll from '@/components/common/fading-scroll';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import RemoteImage from '@/components/common/remote-image';
import StatusPill from '@/components/common/status-pill';
import { Permission } from '@/constants/permissions';
import { RequestStatus } from '@/constants/resources/tenancy-detail-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Mode = 'detail' | 'reject' | 'ask' | 'answer' | 'escalate' | 'correction' | 'removal';

type EvidenceReviewProp = {
	reports: LandlordEvidence[];
	requests?: ChangeRequest[];
	title?: string;
	emptyText?: string;
	onChanged: () => Promise<unknown> | void;
};

const canAskToRemove = (report: LandlordEvidence) =>
	report.status === 'APPROVED' || report.status === 'REJECTED' || report.status === 'CANCELLED';

const canEscalate = (report: LandlordEvidence) =>
	report.status === 'EXPIRED' || (report.status === 'DISPUTED' && report.escalated_at === null);

export default function EvidenceReview({
	reports,
	requests = [],
	title,
	emptyText,
	onChanged
}: Readonly<EvidenceReviewProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const { can } = usePermission();
	const [openId, setOpenId] = useState<number | null>(null);
	const [mode, setMode] = useState<Mode>('detail');
	const [viewing, setViewing] = useState<number | null>(null);
	const [error, setError] = useState('');
	const report = reports.find((item) => item.id === openId) ?? null;
	const waiting = (report: LandlordEvidence) =>
		requests.some(
			(request) =>
				request.status === 'PENDING_REVIEW' && request.record_ids.includes(report.record_id)
		);
	const photoUrl = (photoId: number) => EndPoints.landlord_evidence_photo(photoId);

	const close = () => {
		setOpenId(null);
		setMode('detail');
		setError('');
	};

	const run = async (action: Promise<unknown>) => {
		setError('');
		const result = await action;
		if (result && isException(result as never)) {
			setError(ErrorMessage(result as never).title);
			return false;
		}
		await onChanged();
		return true;
	};

	return (
		<>
			{reports.length === 0 ? (
				emptyText ? (
					<Text style={themeStyle.note}>{emptyText}</Text>
				) : null
			) : (
				<ListGroup title={title}>
					{reports.map((item) => {
						const status = landlordStatusFor(item);
						return (
							<ListRow
								key={item.id}
								title={item.title}
								subtitle={`${item.author} · Seen ${TimeHelper.formatDate(item.observed_at)}${item.photos.length ? ` · ${item.photos.length} photo${item.photos.length === 1 ? '' : 's'}` : ''}`}
								trailing={<StatusPill {...status} />}
								onPress={() => setOpenId(item.id)}
							/>
						);
					})}
				</ListGroup>
			)}
			{requests.length > 0 ? (
				<ListGroup title="Requests to an admin">
					{requests.map((request) => {
						const status = RequestStatus[request.status] ?? RequestStatus.PENDING_REVIEW;
						const withdrawable =
							request.status === 'PENDING_REVIEW' && request.requester_side === 'LANDLORD';
						return (
							<ListRow
								key={request.key}
								title={request.heading}
								subtitle={[request.detail, request.admin_reason].filter(Boolean).join('\n')}
								trailing={
									withdrawable &&
									can(
										request.kind === 'Correction'
											? Permission.ReviewSubmit
											: Permission.ReviewRequestRemoval
									) ? (
										<Button
											label="Withdraw"
											variant="quiet"
											onPress={() =>
												Confirm.show({
													title: 'Withdraw this request?',
													message: 'The admin will not review it.',
													confirmLabel: 'Withdraw',
													onConfirm: async () => {
														await handleWithdrawLandlordRequest(request.kind, request.id);
														await onChanged();
													}
												})
											}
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

			{report && mode === 'correction' ? (
				<RequestSheet
					title={`Ask for a correction to ${report.title}`}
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
							initial: report.description ?? '',
							missing: 'Write the corrected wording.'
						},
						{
							key: 'why_change_needed',
							label: 'Why it needs changing',
							missing: 'Say why it needs changing.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleAskLandlordCorrection({
							record_id: report.record_id,
							what_is_incorrect: values.what_is_incorrect,
							proposed_replacement: values.proposed_replacement,
							why_change_needed: values.why_change_needed
						});
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{report && mode === 'removal' ? (
				<RequestSheet
					title={`Ask to remove ${report.title}`}
					intro="An admin decides whether the note is removed."
					submitLabel="Ask for removal"
					tone="danger"
					fields={[
						{
							key: 'reason',
							label: 'Why should it be removed?',
							missing: 'Say why it should be removed.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleAskLandlordRemoval(report.record_id, values.reason);
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}

			{report && mode === 'reject' ? (
				<RequestSheet
					title="Reject this report"
					intro="The tenant is told why."
					submitLabel="Reject report"
					tone="danger"
					fields={[
						{
							key: 'reason',
							label: 'Why you are rejecting it',
							missing: 'Say why you are rejecting it.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleRejectEvidence(report.id, values.reason);
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{report && mode === 'ask' ? (
				<RequestSheet
					title="Ask for more information"
					intro="The tenant can answer and add to the report."
					submitLabel="Send question"
					fields={[
						{
							key: 'reason',
							label: 'What do you need to know?',
							missing: 'Write your question.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleAskForInformation(report.id, values.reason);
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{report && mode === 'answer' ? (
				<RequestSheet
					title="Reply to the admin"
					intro={report.information_request ?? 'An admin asked for more information.'}
					submitLabel="Send reply"
					fields={[
						{
							key: 'message',
							label: 'Your reply',
							missing: 'Write your reply.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleAnswerAdminQuestion(report.id, values.message);
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}
			{report && mode === 'escalate' ? (
				<RequestSheet
					title="Ask an admin to decide"
					submitLabel="Ask an admin"
					fields={[
						{
							key: 'reason',
							label: 'Why should an admin decide?',
							missing: 'Say why an admin should decide.'
						}
					]}
					onSubmit={async (values) => {
						const result = await handleEscalateLandlordEvidence(report.id, values.reason);
						if (!result) await onChanged();
						return result;
					}}
					onClose={close}
				/>
			) : null}

			{report && mode === 'detail' ? (
				<BottomSheet
					visible
					title={report.title}
					onClose={close}
					footer={
						<View style={themeStyle.actions}>
							{error ? <Banner title={error} /> : null}
							{report.status === 'PENDING_REVIEW' && can(Permission.ReviewDecide) ? (
								<>
									<Button
										label="Approve"
										onPress={() =>
											Confirm.show({
												title: 'Approve this report?',
												message: 'It becomes part of the unit’s condition record.',
												confirmLabel: 'Approve',
												onConfirm: async () => {
													if (await run(handleApproveEvidence(report.id))) close();
												}
											})
										}
									/>
									<Button
										label="Ask for more information"
										variant="tonal"
										onPress={() => setMode('ask')}
									/>
									<Button label="Reject" variant="quiet" onPress={() => setMode('reject')} />
								</>
							) : null}
							{canAskToRemove(report) ? (
								waiting(report) ? (
									<Text style={themeStyle.note}>Waiting for an admin</Text>
								) : (
									<>
										{report.status === 'APPROVED' && can(Permission.ReviewSubmit) ? (
											<Button
												label="Ask for a correction"
												variant="quiet"
												onPress={() => setMode('correction')}
											/>
										) : null}
										{can(Permission.ReviewRequestRemoval) ? (
											<Button
												label="Ask to remove"
												variant="quiet"
												onPress={() => setMode('removal')}
											/>
										) : null}
									</>
								)
							) : null}
							{report.status === 'NEEDS_INFORMATION' &&
							report.escalated_at !== null &&
							can(Permission.ReviewEscalate) ? (
								<Button label="Reply to the admin" onPress={() => setMode('answer')} />
							) : null}
							{canEscalate(report) && can(Permission.ReviewEscalate) ? (
								<Button
									label="Ask an admin to decide"
									variant="tonal"
									onPress={() => setMode('escalate')}
								/>
							) : null}
						</View>
					}
				>
					<View style={themeStyle.head}>
						<StatusPill {...landlordStatusFor(report)} />
						<Text
							style={themeStyle.note}
						>{`${report.author} · ${TimeHelper.formatDate(report.observed_at)}`}</Text>
					</View>
					{report.description ? <Text style={themeStyle.body}>{report.description}</Text> : null}
					{report.rejection_reason ? (
						<Text style={themeStyle.note}>{`Your reason: ${report.rejection_reason}`}</Text>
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
									title={
										message.kind === 'QUESTION' ? `${message.by} asked` : `${message.by} replied`
									}
									subtitle={`${message.text}\n${TimeHelper.formatDate(message.at)}`}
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
			) : null}
		</>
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
		note: { ...Type.footnote, color: color.TextSecondary },
		photo: { width: 96, height: 96, borderRadius: 16 }
	});
