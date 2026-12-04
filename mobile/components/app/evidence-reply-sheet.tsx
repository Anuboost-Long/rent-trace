import { ReportedCondition } from '@/@types/tenancy/type';
import { isException } from '@/api/api-helper';
import { handleReplyToQuestion } from '@/api/services/tenancy/request-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import AttachmentField from '@/components/input/attachment-field';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSourcePrompt from '@/hooks/useSourcePrompt';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { PickedFile, pickPhotos } from '@/utils/file-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

const MAX_PHOTOS = 5;

type EvidenceReplySheetProp = {
	tenancyId: number;
	report: ReportedCondition;
	onClose: () => void;
};

/** Answers a question about a report. Like the web, the answer can also fix the details and add photos. */
export default function EvidenceReplySheet({
	tenancyId,
	report,
	onClose
}: Readonly<EvidenceReplySheetProp>) {
	const prompt = useSourcePrompt();
	const { themeStyle } = useThemeStyle(styles);
	const [message, setMessage] = useState('');
	const [title, setTitle] = useState(report.title);
	const [description, setDescription] = useState(report.description ?? '');
	const [photos, setPhotos] = useState<PickedFile[]>([]);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const room = MAX_PHOTOS - report.photos.length;
	const fromAdmin = report.escalated_at !== null;

	const submit = async () => {
		if (!FormValidation.isFilled(message)) return setErrors({ message: 'Write your answer.' });
		const result = await handleReplyToQuestion(
			tenancyId,
			report.id,
			{
				message: message.trim(),
				...(title.trim() !== report.title && { title: title.trim() }),
				...(description.trim() !== (report.description ?? '') && {
					description: description.trim()
				})
			},
			photos
		);
		if (result && isException(result)) return setErrors({ form: ErrorMessage(result).title });
		onClose();
	};

	return (
		<BottomSheet
			visible
			title={fromAdmin ? 'Reply to the admin' : 'Reply to your landlord'}
			onClose={onClose}
			footer={<Button label="Send reply" onPress={submit} />}
		>
			{errors.form ? <Banner title={errors.form} /> : null}
			{report.information_request ? (
				<Text style={themeStyle.question}>{report.information_request}</Text>
			) : null}
			<LabelInput
				label="Your answer"
				value={message}
				onChangeText={(value) => {
					setMessage(value);
					setErrors({});
				}}
				errorMessage={errors.message}
				isMultiline
				autoCapitalize="sentences"
			/>
			<LabelInput label="What it is" value={title} onChangeText={setTitle} />
			<LabelInput
				label="What you saw"
				value={description}
				onChangeText={setDescription}
				isMultiline
				autoCapitalize="sentences"
			/>
			{room > 0 ? (
				<AttachmentField
					label="Add photos (optional)"
					photos
					files={photos}
					max={room}
					addLabel="Add photos"
					onAdd={async () =>
						setPhotos([
							...photos,
							...(await pickPhotos(prompt.picker, { limit: room - photos.length }))
						])
					}
					onRemove={(index) => setPhotos(photos.filter((_, position) => position !== index))}
					helperText="JPEG or PNG, up to 10 MB each."
				/>
			) : null}
			{prompt.sheet}
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		question: { ...Type.callout, color: color.TextSecondary }
	});
