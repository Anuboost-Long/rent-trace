import { ClosureOutcome, IssueDetail } from '@/@types/records/type';
import { isException } from '@/api/api-helper';
import {
	handleBookProvider,
	handleCloseVacant,
	handleIssueStep
} from '@/api/services/records/issue-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import ChipField from '@/components/input/chip-field';
import LabelInput from '@/components/input/label-input';
import { ClosureOutcomeLabel } from '@/constants/resources/tenancy-detail-resource';
import { ErrorMessage } from '@/utils/error-message-helper';
import { useState } from 'react';
import { View } from 'react-native';

type Sheet = 'book' | 'close' | null;

type IssueLandlordActionsProp = {
	issue: IssueDetail;
	onDone: () => Promise<unknown> | void;
};

/** What a landlord can do with a repair, following the actions the API offers right now. */
export default function IssueLandlordActions({
	issue,
	onDone
}: Readonly<IssueLandlordActionsProp>) {
	const [sheet, setSheet] = useState<Sheet>(null);
	const [error, setError] = useState('');
	const [provider, setProvider] = useState('');
	const [visit, setVisit] = useState('');
	const [outcome, setOutcome] = useState<ClosureOutcome>('FIXED');
	const [reason, setReason] = useState('');
	const can = (action: string) => issue.actions.includes(action);

	const run = async (action: Promise<unknown>) => {
		setError('');
		const result = await action;
		if (result && isException(result as never)) {
			setError(ErrorMessage(result as never).title);
			return false;
		}
		await onDone();
		return true;
	};

	const options = (issue.provider_options ?? []).map((item) => ({
		value: String(item.id),
		label: `${item.business_name}${item.is_recommended ? ' (preferred)' : ''}${item.matches_category ? ' · matches' : ''}`
	}));

	const book = async () => {
		if (!provider) return setError('Choose who is coming.');
		if (visit && !/^\d{4}-\d{2}-\d{2}$/.test(visit))
			return setError('Use the format 2026-12-31 for the visit date.');
		if (
			await run(
				handleBookProvider(
					issue.id,
					Number(provider),
					visit ? new Date(`${visit}T09:00:00`).toISOString() : undefined
				)
			)
		) {
			setSheet(null);
			setProvider('');
			setVisit('');
		}
	};

	const closeNow = async () => {
		if (!reason.trim()) return setError('Say why it can be closed.');
		if (await run(handleCloseVacant(issue.id, outcome, reason.trim()))) {
			setSheet(null);
			setReason('');
		}
	};

	const any = ['ACKNOWLEDGE', 'START', 'ASSIGN_PROVIDER', 'COMPLETE_VISIT', 'CLOSE_VACANT'].some(
		can
	);
	if (!any) return null;

	return (
		<View style={{ gap: 10 }}>
			{error && !sheet ? <Banner title={error} /> : null}
			{can('ACKNOWLEDGE') ? (
				<Button label="Acknowledge" onPress={() => run(handleIssueStep(issue.id, 'acknowledge'))} />
			) : null}
			{can('START') ? (
				<Button label="Start work" onPress={() => run(handleIssueStep(issue.id, 'start'))} />
			) : null}
			{can('ASSIGN_PROVIDER') ? (
				<Button label="Book a tradesperson" variant="tonal" onPress={() => setSheet('book')} />
			) : null}
			{can('COMPLETE_VISIT') ? (
				<Button
					label="Mark the visit done"
					variant="tonal"
					onPress={() =>
						Confirm.show({
							title: 'Mark the visit as done?',
							message: 'Your tenants are told the tradesperson has been.',
							confirmLabel: 'Mark done',
							onConfirm: async () =>
								void (await run(handleIssueStep(issue.id, 'assignment/complete')))
						})
					}
				/>
			) : null}
			{can('CLOSE_VACANT') ? (
				<Button label="Close this issue" variant="quiet" onPress={() => setSheet('close')} />
			) : null}

			{sheet === 'book' ? (
				<BottomSheet
					visible
					title="Book a tradesperson"
					onClose={() => {
						setSheet(null);
						setError('');
					}}
					footer={<Button label="Book" onPress={book} />}
				>
					{error ? <Banner title={error} /> : null}
					{options.length === 0 ? (
						<Banner
							tone="info"
							title="No tradespeople linked to this property"
							message="Add one under Tradespeople and link them to the property."
						/>
					) : (
						<ChipField
							label="Tradesperson"
							options={options}
							value={provider}
							onChange={setProvider}
						/>
					)}
					<LabelInput
						label="Date they are coming (optional)"
						value={visit}
						onChangeText={setVisit}
						keyboardType="numbers-and-punctuation"
						helperText="Your tenants are told who is coming, with their contact details."
					/>
				</BottomSheet>
			) : null}
			{sheet === 'close' ? (
				<BottomSheet
					visible
					title="Close this issue"
					onClose={() => {
						setSheet(null);
						setError('');
					}}
					footer={<Button label="Close issue" onPress={closeNow} />}
				>
					{error ? <Banner title={error} /> : null}
					<ChipField
						label="Outcome"
						options={(Object.keys(ClosureOutcomeLabel) as ClosureOutcome[]).map((value) => ({
							value,
							label: ClosureOutcomeLabel[value]
						}))}
						value={outcome}
						onChange={setOutcome}
					/>
					<LabelInput
						label="Why it can be closed"
						value={reason}
						onChangeText={setReason}
						isMultiline
						maxLength={1000}
						helperText="Nobody lives here now, so you can close it yourself."
					/>
				</BottomSheet>
			) : null}
		</View>
	);
}
