import { isException } from '@/api/api-helper';
import { handleSubmitEvidence } from '@/api/services/tenancy/file-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import AttachmentField from '@/components/input/attachment-field';
import DateField from '@/components/input/date-field';
import LabelInput from '@/components/input/label-input';
import useSourcePrompt from '@/hooks/useSourcePrompt';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { PickedFile, pickPhotos } from '@/utils/file-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

type ReportConditionSheetProp = { tenancyId: number; onClose: () => void };

const today = () => new Date().toISOString().slice(0, 10);

const MAX_PHOTOS = 5;

export default function ReportConditionSheet({
	tenancyId,
	onClose
}: Readonly<ReportConditionSheetProp>) {
	const prompt = useSourcePrompt();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [seen, setSeen] = useState(today());
	const [photos, setPhotos] = useState<PickedFile[]>([]);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const submit = async () => {
		const missing = {
			title: FormValidation.isFilled(title) ? '' : 'Say what you saw.',
			observed_at: /^\d{4}-\d{2}-\d{2}$/.test(seen) ? '' : 'Choose the date you saw it.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const result = await handleSubmitEvidence(
			tenancyId,
			{
				title: title.trim(),
				description: description.trim() || undefined,
				observed_at: new Date(`${seen}T09:00:00`).toISOString()
			},
			photos
		);
		if (result && isException(result)) {
			return setErrors({
				...FieldErrors(result),
				form: ErrorMessage(result).title
			});
		}
		onClose();
	};

	return (
		<BottomSheet
			visible
			title="Report a condition"
			onClose={onClose}
			footer={<Button label="Send report" onPress={submit} />}
		>
			{errors.form && !errors.title && !errors.observed_at ? <Banner title={errors.form} /> : null}
			<LabelInput
				label="What did you see?"
				value={title}
				onChangeText={(value) => {
					setTitle(value);
					setErrors({});
				}}
				errorMessage={errors.title}
			/>
			<LabelInput
				label="More detail (optional)"
				value={description}
				onChangeText={setDescription}
				isMultiline
			/>
			<DateField
				label="Date you saw it"
				value={seen}
				onChange={(value) => {
					setSeen(value);
					setErrors({});
				}}
				errorMessage={errors.observed_at}
				maxDate={today()}
			/>
			<AttachmentField
				label="Photos (optional)"
				photos
				files={photos}
				addLabel="Add photos"
				max={MAX_PHOTOS}
				onAdd={async () =>
					setPhotos([
						...photos,
						...(await pickPhotos(prompt.picker, { limit: MAX_PHOTOS - photos.length }))
					])
				}
				onRemove={(index) => setPhotos(photos.filter((_, position) => position !== index))}
				helperText="JPEG or PNG, up to 10 MB each. Your landlord reviews the report."
			/>
			{prompt.sheet}
		</BottomSheet>
	);
}
