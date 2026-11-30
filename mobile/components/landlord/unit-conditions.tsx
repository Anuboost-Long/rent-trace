import { UnitCondition } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import {
	handleDeleteCondition,
	handleGetUnitConditions,
	handleSaveCondition
} from '@/api/services/landlord/review-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { EyeIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';

const today = () => new Date().toISOString().slice(0, 10);

function ConditionSheet({
	unitId,
	note,
	onClose,
	onRemove
}: Readonly<{
	unitId: number;
	note?: UnitCondition;
	onRemove?: () => void;
	onClose: (changed: boolean) => void;
}>) {
	const { theme } = useThemeStyle(() => ({}));
	const [title, setTitle] = useState(note?.title ?? '');
	const [description, setDescription] = useState(note?.description ?? '');
	const [seen, setSeen] = useState(note ? note.observed_at.slice(0, 10) : today());
	const [shown, setShown] = useState(note?.is_shown_to_tenants ?? false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const submit = async () => {
		const missing = {
			title: FormValidation.isFilled(title) ? '' : 'Give the note a title.',
			observed_at: /^\d{4}-\d{2}-\d{2}$/.test(seen) ? '' : 'Use the format 2026-12-31.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const result = await handleSaveCondition(
			unitId,
			{
				title: title.trim(),
				description: description.trim(),
				observed_at: new Date(`${seen}T09:00:00`).toISOString(),
				is_shown_to_tenants: shown
			},
			note?.id
		);
		if (result && isException(result))
			return setErrors({
				...FieldErrors(result),
				form: ErrorMessage(result).title
			});
		onClose(true);
	};

	return (
		<BottomSheet
			visible
			title={note ? 'Edit condition note' : 'Add a condition note'}
			onClose={() => onClose(false)}
			footer={<Button label="Save note" onPress={submit} />}
		>
			{errors.form && !errors.title && !errors.observed_at ? <Banner title={errors.form} /> : null}
			<LabelInput
				label="Title"
				value={title}
				onChangeText={(value) => {
					setTitle(value);
					setErrors({});
				}}
				errorMessage={errors.title}
			/>
			<LabelInput
				label="What you found"
				value={description}
				onChangeText={setDescription}
				errorMessage={errors.description}
				isMultiline
			/>
			<LabelInput
				label="Date checked"
				value={seen}
				onChangeText={(value) => {
					setSeen(value);
					setErrors({});
				}}
				errorMessage={errors.observed_at}
				helperText="Year, month, day, for example 2026-12-31."
				keyboardType="numbers-and-punctuation"
			/>
			<ListGroup>
				<ListRow
					icon={EyeIcon}
					title="Show to tenants"
					subtitle="Tenants of this unit can read it"
					trailing={
						<Switch
							accessibilityLabel="Show to tenants"
							value={shown}
							onValueChange={setShown}
							trackColor={{
								false: theme.colors.SurfaceMuted,
								true: theme.colors.Primary
							}}
							thumbColor={theme.colors.Surface}
						/>
					}
				/>
			</ListGroup>
			{onRemove ? <Button label="Remove note" variant="danger" onPress={onRemove} /> : null}
		</BottomSheet>
	);
}

/** The landlord's own condition notes for a unit, with the choice of which tenants may read. */
export default function UnitConditions({
	unitId,
	canEdit = true
}: Readonly<{ unitId: number; canEdit?: boolean }>) {
	const { themeStyle } = useThemeStyle((color) => ({
		note: { ...Type.callout, color: color.TextSecondary }
	}));
	const [notes, setNotes] = useState<UnitCondition[]>([]);
	const [sheet, setSheet] = useState<UnitCondition | 'new' | null>(null);
	const [version, setVersion] = useState(0);

	useEffect(() => {
		void handleGetUnitConditions(unitId).then(setNotes);
	}, [unitId, version]);

	const remove = (note: UnitCondition) =>
		Confirm.show({
			title: `Remove ${note.title}?`,
			message: 'Tenants no longer see it.',
			confirmLabel: 'Remove',
			tone: 'danger',
			onConfirm: async () => {
				await handleDeleteCondition(note.id);
				setVersion((value) => value + 1);
			}
		});

	return (
		<View style={{ gap: 12 }}>
			<SectionTitle
				title="Condition notes"
				actionLabel={canEdit ? 'Add a note' : undefined}
				onAction={canEdit ? () => setSheet('new') : undefined}
			/>
			{notes.length === 0 ? (
				<Text style={themeStyle.note}>
					Record the state of the place. You choose which notes your tenants see.
				</Text>
			) : (
				<ListGroup>
					{notes.map((note) => (
						<ListRow
							key={note.id}
							title={note.title}
							subtitle={[note.description, `Checked ${TimeHelper.formatDate(note.observed_at)}`]
								.filter(Boolean)
								.join('\n')}
							trailing={
								<StatusPill
									label={note.is_shown_to_tenants ? 'Shown to tenants' : 'Private'}
									tone={note.is_shown_to_tenants ? 'success' : 'neutral'}
								/>
							}
							onPress={canEdit ? () => setSheet(note) : undefined}
						/>
					))}
				</ListGroup>
			)}
			{notes.length > 0 && canEdit ? (
				<Text style={themeStyle.note}>Tap a note to edit it.</Text>
			) : null}
			{sheet ? (
				<ConditionSheet
					unitId={unitId}
					note={sheet === 'new' ? undefined : sheet}
					onRemove={
						sheet === 'new'
							? undefined
							: () => {
									setSheet(null);
									remove(sheet);
								}
					}
					onClose={(changed) => {
						setSheet(null);
						if (changed) setVersion((value) => value + 1);
					}}
				/>
			) : null}
		</View>
	);
}
