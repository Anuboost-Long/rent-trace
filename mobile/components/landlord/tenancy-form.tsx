import { LandlordTenancyDetail } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import {
	handleGetLandlordProperties,
	handleGetLandlordProperty
} from '@/api/services/landlord/action';
import { LandlordPropertiesAtom, LandlordPropertyAtom } from '@/api/services/landlord/jotai';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import SectionTitle from '@/components/common/section-title';
import ChipField from '@/components/input/chip-field';
import LabelInput from '@/components/input/label-input';
import { RentFrequencyLabel, options } from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { useAtomValue } from 'jotai';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONEY = /^\d+(\.\d{1,2})?$/;

type TenancyFormProp = {
	tenancy?: LandlordTenancyDetail | null;
	/** Starts the form on this property, for example when it is opened from the property's own screen. */
	initialPropertyId?: number;
	submitLabel: string;
	onSubmit: (body: Record<string, string | number | null>) => Promise<unknown>;
};

export default function TenancyForm({
	tenancy,
	initialPropertyId,
	submitLabel,
	onSubmit
}: Readonly<TenancyFormProp>) {
	const editing = Boolean(tenancy);
	const properties = useAtomValue(LandlordPropertiesAtom);
	const { detail } = useAtomValue(LandlordPropertyAtom);
	const [propertyId, setPropertyId] = useState(initialPropertyId ? String(initialPropertyId) : '');
	const [unitId, setUnitId] = useState('');
	const [start, setStart] = useState(tenancy?.start_date ?? '');
	const [end, setEnd] = useState(tenancy?.end_date ?? '');
	const [rent, setRent] = useState<string | null>(tenancy ? (tenancy.rent_amount ?? '') : null);
	const [frequency, setFrequency] = useState<string | null>(
		tenancy ? (tenancy.rent_frequency ?? 'WEEKLY') : null
	);
	const [bond, setBond] = useState(tenancy?.bond_amount ?? '');
	const [notes, setNotes] = useState(tenancy?.notes ?? '');
	const [errors, setErrors] = useState<Record<string, string>>({});

	useEffect(() => {
		if (!editing && properties.items.length === 0) void handleGetLandlordProperties({});
	}, [editing, properties.items.length]);

	useEffect(() => {
		if (initialPropertyId) void handleGetLandlordProperty(initialPropertyId);
	}, [initialPropertyId]);

	const chooseProperty = (value: string) => {
		setPropertyId(value);
		setUnitId('');
		setErrors({});
		void handleGetLandlordProperty(Number(value));
	};

	const units = detail && String(detail.id) === propertyId ? detail.units : [];
	const chosenUnitId = unitId || (units.length === 1 ? String(units[0].id) : '');
	const chosenUnit = units.find((entry) => String(entry.id) === chosenUnitId);
	const rentShown = rent ?? chosenUnit?.rent_amount ?? '';
	const frequencyShown = frequency ?? chosenUnit?.rent_frequency ?? 'WEEKLY';
	const chooseUnit = (value: string) => {
		setUnitId(value);
		setRent(null);
		setFrequency(null);
		setErrors({});
	};

	const clear = (setter: (value: string) => void) => (value: string) => {
		setter(value);
		setErrors({});
	};

	const submit = async () => {
		const missing = {
			unit: editing || chosenUnitId ? '' : 'Choose the unit being rented.',
			start_date: DATE.test(start.trim()) ? '' : 'Use the format 2026-12-31.',
			end_date: !end.trim() || DATE.test(end.trim()) ? '' : 'Use the format 2026-12-31.',
			rent_amount:
				!rentShown.trim() || MONEY.test(rentShown.trim())
					? ''
					: 'Enter an amount like 650 or 650.50.',
			bond_amount: !bond.trim() || MONEY.test(bond.trim()) ? '' : 'Enter an amount like 2600.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const body = {
			...(editing ? {} : { property_unit_id: Number(chosenUnitId) }),
			start_date: start.trim(),
			end_date: end.trim() || null,
			rent_amount: rentShown.trim() || null,
			rent_frequency: rentShown.trim() ? frequencyShown : null,
			bond_amount: bond.trim() || null,
			notes: notes.trim() || null
		};
		const result = await onSubmit(body);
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

			{editing ? null : (
				<View style={styles.group}>
					<SectionTitle title="What is being rented" />
					{properties.items.length === 0 && !properties.loading ? (
						<Text style={styles.note}>Add a property and a unit first.</Text>
					) : (
						<ChipField
							label="Property"
							options={properties.items.map((property) => ({
								value: String(property.id),
								label: property.property_name ?? property.address_line_1
							}))}
							value={propertyId}
							onChange={chooseProperty}
						/>
					)}
					{propertyId ? (
						units.length === 0 ? (
							<Text style={styles.note}>This property has no units yet. Add one first.</Text>
						) : (
							<ChipField
								label="Unit"
								options={units.map((unit) => ({
									value: String(unit.id),
									label: unit.name
								}))}
								value={chosenUnitId}
								onChange={chooseUnit}
								errorMessage={errors.unit ?? errors.property_unit_id}
							/>
						)
					) : errors.unit ? (
						<Text style={styles.error}>{errors.unit}</Text>
					) : null}
				</View>
			)}

			<View style={styles.group}>
				<SectionTitle title="Dates" />
				<LabelInput
					label="Start date"
					value={start}
					onChangeText={clear(setStart)}
					errorMessage={errors.start_date}
					helperText="Year, month, day, for example 2026-12-31."
					keyboardType="numbers-and-punctuation"
				/>
				<LabelInput
					label="End date (optional)"
					value={end}
					onChangeText={clear(setEnd)}
					errorMessage={errors.end_date}
					keyboardType="numbers-and-punctuation"
				/>
			</View>

			<View style={styles.group}>
				<SectionTitle title="Rent and bond" />
				<LabelInput
					label="Rent (optional)"
					value={rentShown}
					onChangeText={clear(setRent)}
					errorMessage={errors.rent_amount}
					keyboardType="decimal-pad"
				/>
				<ChipField
					label="Rent is paid"
					options={options(RentFrequencyLabel)}
					value={frequencyShown}
					onChange={clear(setFrequency)}
					errorMessage={errors.rent_frequency}
				/>
				<LabelInput
					label="Bond (optional)"
					value={bond}
					onChangeText={clear(setBond)}
					errorMessage={errors.bond_amount}
					keyboardType="decimal-pad"
					helperText={
						editing
							? 'A higher rent or bond on a running tenancy needs every tenant to approve.'
							: undefined
					}
				/>
			</View>

			<View style={styles.group}>
				<SectionTitle title="Notes" />
				<LabelInput
					label="Private notes (optional)"
					value={notes}
					onChangeText={clear(setNotes)}
					errorMessage={errors.notes}
					isMultiline
				/>
			</View>
		</Container>
	);
}

const styles = StyleSheet.create({
	group: { gap: 14 },
	note: { ...Type.callout, opacity: 0.7 },
	error: { ...Type.footnote, color: '#B42318' }
});
