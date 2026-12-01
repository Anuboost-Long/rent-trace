import { PropertyDetail } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import SectionTitle from '@/components/common/section-title';
import ChipField from '@/components/input/chip-field';
import LabelInput from '@/components/input/label-input';
import SuburbField from '@/components/input/suburb-field';
import TypeTiles from '@/components/input/type-tiles';
import {
	PropertyStatusLabel,
	PropertyTypeLabel,
	options
} from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const STATES = ['ACT', 'NSW', 'NT', 'QLD', 'SA', 'TAS', 'VIC', 'WA'].map((value) => ({
	value,
	label: value
}));

type Values = {
	property_name: string;
	address_line_1: string;
	address_line_2: string;
	suburb: string;
	state: string;
	postcode: string;
	property_type: string;
	property_status: string;
	public_description: string;
	private_notes: string;
};

const initialValues = (property?: PropertyDetail | null): Values => ({
	property_name: property?.property_name ?? '',
	address_line_1: property?.address_line_1 ?? '',
	address_line_2: property?.address_line_2 ?? '',
	suburb: property?.suburb ?? '',
	state: property?.state ?? '',
	postcode: property?.postcode ?? '',
	property_type: property?.property_type ?? '',
	property_status: property?.property_status ?? 'ACTIVE',
	public_description: property?.public_description ?? '',
	private_notes: property?.private_notes ?? ''
});

type PropertyFormProp = {
	property?: PropertyDetail | null;
	submitLabel: string;
	onSubmit: (body: Record<string, string | null>) => Promise<unknown>;
};

export default function PropertyForm({
	property,
	submitLabel,
	onSubmit
}: Readonly<PropertyFormProp>) {
	const { themeStyle } = useThemeStyle(hintStyles);
	const editing = Boolean(property);
	const [values, setValues] = useState<Values>(() => initialValues(property));
	const [errors, setErrors] = useState<Record<string, string>>({});
	const set = (key: keyof Values) => (value: string) => {
		setValues((previous) => ({ ...previous, [key]: value }));
		setErrors({});
	};

	const submit = async () => {
		const missing = {
			address_line_1: FormValidation.isFilled(values.address_line_1)
				? ''
				: 'Enter the street address.',
			suburb: FormValidation.isFilled(values.suburb) ? '' : 'Choose the suburb from the list.',
			state: values.state ? '' : 'Choose the state.',
			postcode: /^\d{4}$/.test(values.postcode.trim()) ? '' : 'Enter a 4 digit postcode.',
			property_type: values.property_type ? '' : 'Choose what kind of property it is.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const nullable = (text: string) => (text.trim() ? text.trim() : null);
		const result = await onSubmit({
			property_name: nullable(values.property_name),
			address_line_1: values.address_line_1.trim(),
			address_line_2: nullable(values.address_line_2),
			suburb: values.suburb.trim(),
			state: values.state,
			postcode: values.postcode.trim(),
			property_type: values.property_type,
			public_description: nullable(values.public_description),
			private_notes: nullable(values.private_notes),
			...(editing && { property_status: values.property_status })
		});
		if (result && isException(result as never)) {
			setErrors({
				...FieldErrors(result as never),
				form: ErrorMessage(result as never).title
			});
		}
	};

	const fieldError = Object.keys(errors).some((key) => key !== 'form');

	return (
		<Container edges={['bottom']} footer={<Button label={submitLabel} onPress={submit} />}>
			{errors.form && !fieldError ? <Banner title={errors.form} /> : null}

			<View style={styles.group}>
				<SectionTitle title="Where is it?" />
				<Text style={themeStyle.hint}>
					Choose the state first, then search for the suburb. The postcode fills in for you.
				</Text>
				<ChipField
					label="State"
					options={STATES}
					value={values.state}
					onChange={(state) => {
						if (state === values.state) return;
						setValues((previous) => ({ ...previous, state, suburb: '', postcode: '' }));
						setErrors({});
					}}
					errorMessage={errors.state}
				/>
				<SuburbField
					key={values.state}
					state={values.state}
					value={values.suburb}
					onPick={({ suburb, postcode }) => {
						setValues((previous) => ({ ...previous, suburb, postcode }));
						setErrors({});
					}}
					onClear={() => setValues((previous) => ({ ...previous, suburb: '' }))}
					errorMessage={errors.suburb}
				/>
				<LabelInput
					label="Postcode"
					value={values.postcode}
					onChangeText={set('postcode')}
					errorMessage={errors.postcode}
					keyboardType="number-pad"
					maxLength={4}
				/>
				<LabelInput
					label="Street address"
					value={values.address_line_1}
					onChangeText={set('address_line_1')}
					errorMessage={errors.address_line_1}
					autoComplete="address-line1"
				/>
				<LabelInput
					label="Unit, level or building (optional)"
					value={values.address_line_2}
					onChangeText={set('address_line_2')}
					errorMessage={errors.address_line_2}
				/>
			</View>

			<View style={styles.group}>
				<SectionTitle title="What is it?" />
				<TypeTiles
					label="Kind of property"
					options={options(PropertyTypeLabel)}
					value={values.property_type}
					onChange={set('property_type')}
					errorMessage={errors.property_type}
				/>
				<LabelInput
					label="Name (optional)"
					value={values.property_name}
					onChangeText={set('property_name')}
					errorMessage={errors.property_name}
					helperText="For example, Smith Street house. Your tenants see it."
				/>
				{editing ? (
					<ChipField
						label="Status"
						options={options(PropertyStatusLabel)}
						value={values.property_status}
						onChange={set('property_status')}
						errorMessage={errors.property_status}
					/>
				) : null}
			</View>

			<View style={styles.group}>
				<SectionTitle title="Describe it" />
				<LabelInput
					label="Description shown to the public (optional)"
					value={values.public_description}
					onChangeText={set('public_description')}
					errorMessage={errors.public_description}
					isMultiline
				/>
				<LabelInput
					label="Private notes (only you see these)"
					value={values.private_notes}
					onChangeText={set('private_notes')}
					errorMessage={errors.private_notes}
					isMultiline
				/>
			</View>
		</Container>
	);
}

const styles = StyleSheet.create({ group: { gap: 16 } });

const hintStyles = (color: ThemeColors) =>
	StyleSheet.create({ hint: { ...Type.callout, color: color.TextSecondary, marginTop: -6 } });
