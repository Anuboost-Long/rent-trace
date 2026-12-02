import { isException } from '@/api/api-helper';
import { handleGetIssueCategories, handleReportIssue } from '@/api/services/tenancy/file-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import FadingScroll from '@/components/common/fading-scroll';
import AttachmentField from '@/components/input/attachment-field';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSourcePrompt from '@/hooks/useSourcePrompt';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { PickedFile, pickPhotos } from '@/utils/file-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const PRIORITIES = [
	{ value: 'LOW', label: 'Low' },
	{ value: 'MEDIUM', label: 'Medium' },
	{ value: 'HIGH', label: 'High' },
	{ value: 'URGENT', label: 'Urgent' }
];

type ReportIssueSheetProp = {
	tenancyId: number;
	onClose: () => void;
	onDone?: () => void;
};

const MAX_PHOTOS = 10;

export default function ReportIssueSheet({
	tenancyId,
	onClose,
	onDone
}: Readonly<ReportIssueSheetProp>) {
	const prompt = useSourcePrompt();
	const { themeStyle } = useThemeStyle(styles);
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [priority, setPriority] = useState('MEDIUM');
	const [category, setCategory] = useState<string | undefined>();
	const [categories, setCategories] = useState<{ code: string; name: string }[]>([]);
	const [photos, setPhotos] = useState<PickedFile[]>([]);
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		void handleGetIssueCategories().then(setCategories);
	}, []);

	const submit = async () => {
		const missing = {
			title: FormValidation.isFilled(title) ? '' : 'Say what the problem is.',
			description: FormValidation.isFilled(description) ? '' : 'Describe what is wrong.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const result = await handleReportIssue(
			{
				tenancy_id: tenancyId,
				title: title.trim(),
				description: description.trim(),
				priority,
				...(category && { category_code: category })
			},
			photos
		);
		if (result && isException(result)) {
			return setErrors({
				...FieldErrors(result),
				form: ErrorMessage(result).title
			});
		}
		onDone?.();
		onClose();
	};

	return (
		<BottomSheet
			visible
			title="Report an issue"
			onClose={onClose}
			footer={<Button label="Send report" onPress={submit} />}
		>
			{errors.form && !errors.title && !errors.description ? <Banner title={errors.form} /> : null}
			<LabelInput
				label="What is the problem?"
				value={title}
				onChangeText={(value) => {
					setTitle(value);
					setErrors({});
				}}
				errorMessage={errors.title}
			/>
			<LabelInput
				label="Tell your landlord more"
				value={description}
				onChangeText={(value) => {
					setDescription(value);
					setErrors({});
				}}
				errorMessage={errors.description}
				isMultiline
			/>
			<View style={themeStyle.group}>
				<Text style={themeStyle.label}>How urgent is it?</Text>
				<FadingScroll>
					{PRIORITIES.map((item) => (
						<Chip
							key={item.value}
							label={item.label}
							selected={priority === item.value}
							onPress={() => setPriority(item.value)}
						/>
					))}
				</FadingScroll>
			</View>
			{categories.length > 0 ? (
				<View style={themeStyle.group}>
					<Text style={themeStyle.label}>Kind of problem (optional)</Text>
					<FadingScroll>
						{categories.map((item) => (
							<Chip
								key={item.code}
								label={item.name}
								selected={category === item.code}
								onPress={() => setCategory(category === item.code ? undefined : item.code)}
							/>
						))}
					</FadingScroll>
				</View>
			) : null}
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
				helperText="JPEG or PNG, up to 10 MB each."
			/>
			{prompt.sheet}
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		group: { gap: 8 },
		label: { ...Type.footnote, color: color.TextSecondary }
	});
