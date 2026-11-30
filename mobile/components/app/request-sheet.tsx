import { isException } from '@/api/api-helper';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

export type RequestField = {
	key: string;
	label: string;
	initial?: string;
	helper?: string;
	missing: string;
};

type RequestSheetProp = {
	title: string;
	intro?: string;
	submitLabel: string;
	tone?: 'primary' | 'danger';
	fields: RequestField[];
	onSubmit: (values: Record<string, string>) => Promise<unknown>;
	onClose: () => void;
};

/** One sheet for every "write a reason and send it" form: replying, asking an admin, correction and removal requests. */
export default function RequestSheet({
	title,
	intro,
	submitLabel,
	tone = 'primary',
	fields,
	onSubmit,
	onClose
}: Readonly<RequestSheetProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [values, setValues] = useState<Record<string, string>>(() =>
		Object.fromEntries(fields.map((field) => [field.key, field.initial ?? '']))
	);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const submit = async () => {
		const missing = Object.fromEntries(
			fields.map((field) => [
				field.key,
				FormValidation.isFilled(values[field.key]) ? '' : field.missing
			])
		);
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const trimmed = Object.fromEntries(
			Object.entries(values).map(([key, value]) => [key, value.trim()])
		);
		const result = await onSubmit(trimmed);
		if (result && isException(result as never)) {
			return setErrors({
				...FieldErrors(result as never),
				form: ErrorMessage(result as never).title
			});
		}
		onClose();
	};

	const shownFieldError = fields.some((field) => errors[field.key]);

	return (
		<BottomSheet
			visible
			title={title}
			onClose={onClose}
			footer={<Button label={submitLabel} variant={tone} onPress={submit} />}
		>
			{intro ? <Text style={themeStyle.intro}>{intro}</Text> : null}
			{errors.form && !shownFieldError ? <Banner title={errors.form} /> : null}
			{fields.map((field) => (
				<LabelInput
					key={field.key}
					label={field.label}
					value={values[field.key]}
					onChangeText={(value) => {
						setValues({ ...values, [field.key]: value });
						setErrors({});
					}}
					errorMessage={errors[field.key]}
					helperText={field.helper}
					isMultiline
				/>
			))}
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({ intro: { ...Type.callout, color: color.TextSecondary } });
