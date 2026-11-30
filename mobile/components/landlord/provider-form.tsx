import { Provider } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import { handleGetLandlordProperties } from '@/api/services/landlord/action';
import { LandlordPropertiesAtom } from '@/api/services/landlord/jotai';
import { ProviderBody, handleGetProviderCategories } from '@/api/services/landlord/provider-action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import SectionTitle from '@/components/common/section-title';
import LabelInput from '@/components/input/label-input';
import MultiChipField from '@/components/input/multi-chip-field';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

type ProviderFormProp = {
	provider?: Provider | null;
	submitLabel: string;
	onSubmit: (body: ProviderBody) => Promise<unknown>;
	footerExtra?: React.ReactNode;
};

export default function ProviderForm({
	provider,
	submitLabel,
	onSubmit,
	footerExtra
}: Readonly<ProviderFormProp>) {
	const properties = useAtomValue(LandlordPropertiesAtom);
	const [categories, setCategories] = useState<{ code: string; name: string }[]>([]);
	const [name, setName] = useState(provider?.business_name ?? '');
	const [contact, setContact] = useState(provider?.contact_name ?? '');
	const [phone, setPhone] = useState(provider?.phone_number ?? '');
	const [email, setEmail] = useState(provider?.email ?? '');
	const [website, setWebsite] = useState(provider?.website ?? '');
	const [address, setAddress] = useState(provider?.address ?? '');
	const [about, setAbout] = useState(provider?.description ?? '');
	const [codes, setCodes] = useState<string[]>(provider?.categories.map((item) => item.code) ?? []);
	const [linked, setLinked] = useState<string[]>(
		provider?.properties.map((item) => String(item.property_id)) ?? []
	);
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		void handleGetProviderCategories().then(setCategories);
		if (properties.items.length === 0) void handleGetLandlordProperties({});
	}, [properties.items.length]);

	const clear = (setter: (value: string) => void) => (value: string) => {
		setter(value);
		setErrors({});
	};

	const submit = async () => {
		const missing = {
			business_name: FormValidation.isFilled(name) ? '' : 'Enter their business name.',
			email:
				!email.trim() || FormValidation.isEmail(email.trim()) ? '' : 'Enter a valid email address.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const orNull = (text: string) => (text.trim() ? text.trim() : null);
		const result = await onSubmit({
			business_name: name.trim(),
			contact_name: orNull(contact),
			phone_number: orNull(phone),
			email: orNull(email),
			website: orNull(website),
			address: orNull(address),
			description: orNull(about),
			category_codes: codes,
			properties: linked.map((id) => {
				const existing = provider?.properties.find((item) => String(item.property_id) === id);
				return {
					property_id: Number(id),
					is_recommended: existing?.is_recommended ?? false,
					contract_notes: existing?.contract_notes ?? null
				};
			})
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
				<SectionTitle title="Who they are" />
				<LabelInput
					label="Business name"
					value={name}
					onChangeText={clear(setName)}
					errorMessage={errors.business_name}
				/>
				<LabelInput
					label="Contact person (optional)"
					value={contact}
					onChangeText={clear(setContact)}
					errorMessage={errors.contact_name}
					autoCapitalize="words"
				/>
				<LabelInput
					label="Phone (optional)"
					value={phone}
					onChangeText={clear(setPhone)}
					errorMessage={errors.phone_number}
					keyboardType="phone-pad"
				/>
				<LabelInput
					label="Email (optional)"
					value={email}
					onChangeText={clear(setEmail)}
					errorMessage={errors.email}
					keyboardType="email-address"
					autoCapitalize="none"
				/>
				<LabelInput
					label="Website (optional)"
					value={website}
					onChangeText={clear(setWebsite)}
					errorMessage={errors.website}
					keyboardType="url"
					autoCapitalize="none"
				/>
				<LabelInput
					label="Address (optional)"
					value={address}
					onChangeText={clear(setAddress)}
					errorMessage={errors.address}
				/>
				<LabelInput
					label="About them (optional)"
					value={about}
					onChangeText={clear(setAbout)}
					errorMessage={errors.description}
					isMultiline
				/>
			</View>
			<View style={styles.group}>
				<SectionTitle title="What they do" />
				<MultiChipField
					label="Kinds of work"
					options={categories.map((item) => ({
						value: item.code,
						label: item.name
					}))}
					values={codes}
					onChange={setCodes}
				/>
			</View>
			<View style={styles.group}>
				<SectionTitle title="Where they work" />
				<MultiChipField
					label="Properties"
					options={properties.items.map((item) => ({
						value: String(item.id),
						label: item.property_name ?? item.address_line_1
					}))}
					values={linked}
					onChange={setLinked}
					helperText="Your tenants see them on those properties and you can book them for repairs."
				/>
			</View>
			{footerExtra}
		</Container>
	);
}

const styles = StyleSheet.create({ group: { gap: 14 } });
