import { LandlordUnit } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import { handleCreateUnit, handleUpdateUnit } from '@/api/services/landlord/property-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import ChipField from '@/components/input/chip-field';
import LabelInput from '@/components/input/label-input';
import {
	RentFrequencyLabel,
	UnitTypeLabel,
	options
} from '@/constants/resources/landlord-resource';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { EyeIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Switch, View } from 'react-native';

type UnitSheetProp = {
	propertyId: number;
	unit?: LandlordUnit;
	onClose: () => void;
};

export default function UnitSheet({ propertyId, unit, onClose }: Readonly<UnitSheetProp>) {
	const { theme } = useThemeStyle(() => ({}));
	const [name, setName] = useState(unit?.name ?? '');
	const [number, setNumber] = useState(unit?.unit_number ?? '');
	const [type, setType] = useState(unit?.unit_type ?? '');
	const [description, setDescription] = useState(unit?.description ?? '');
	const [rent, setRent] = useState(unit?.rent_amount ?? '');
	const [frequency, setFrequency] = useState(unit?.rent_frequency ?? 'WEEKLY');
	const [max, setMax] = useState(unit?.max_occupants ? String(unit.max_occupants) : '');
	const [isPublic, setIsPublic] = useState(unit?.is_public ?? true);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const submit = async () => {
		const missing = {
			name: FormValidation.isFilled(name) ? '' : 'Give the unit a name.',
			unit_type: type ? '' : 'Choose what kind of unit it is.',
			rent_amount:
				!rent || /^\d+(\.\d{1,2})?$/.test(rent.trim()) ? '' : 'Enter an amount like 650 or 650.50.',
			max_occupants: !max || /^\d+$/.test(max.trim()) ? '' : 'Enter a whole number.'
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		const body = {
			name: name.trim(),
			unit_number: number.trim() || null,
			unit_type: type,
			description: description.trim() || null,
			is_public: isPublic,
			rent_amount: rent.trim() || null,
			rent_frequency: rent.trim() ? frequency : null,
			max_occupants: max.trim() ? Number(max) : null
		};
		const result = unit
			? await handleUpdateUnit(propertyId, unit.id, body)
			: await handleCreateUnit(propertyId, body);
		if (result && isException(result)) {
			return setErrors({
				...FieldErrors(result),
				form: ErrorMessage(result).title
			});
		}
		onClose();
	};

	const fieldError = Object.keys(errors).some((key) => key !== 'form');
	const clear =
		<T,>(setter: (value: T) => void) =>
		(value: T) => {
			setter(value);
			setErrors({});
		};

	return (
		<BottomSheet
			visible
			title={unit ? 'Edit unit' : 'Add a unit'}
			onClose={onClose}
			footer={<Button label={unit ? 'Save unit' : 'Add unit'} onPress={submit} />}
		>
			{errors.form && !fieldError ? <Banner title={errors.form} /> : null}
			<LabelInput
				label="Name"
				value={name}
				onChangeText={clear(setName)}
				errorMessage={errors.name}
			/>
			<LabelInput
				label="Unit number (optional)"
				value={number}
				onChangeText={clear(setNumber)}
				errorMessage={errors.unit_number}
			/>
			<ChipField
				label="Kind of unit"
				options={options(UnitTypeLabel)}
				value={type}
				onChange={clear(setType)}
				errorMessage={errors.unit_type}
			/>
			<LabelInput
				label="Description (optional)"
				value={description}
				onChangeText={clear(setDescription)}
				errorMessage={errors.description}
				isMultiline
			/>
			<LabelInput
				label="Rent (optional)"
				value={rent}
				onChangeText={clear(setRent)}
				errorMessage={errors.rent_amount}
				keyboardType="decimal-pad"
			/>
			<ChipField
				label="Rent is paid"
				options={options(RentFrequencyLabel)}
				value={frequency}
				onChange={clear(setFrequency)}
				errorMessage={errors.rent_frequency}
			/>
			<LabelInput
				label="Most people who can live here (optional)"
				value={max}
				onChangeText={clear(setMax)}
				errorMessage={errors.max_occupants}
				keyboardType="number-pad"
			/>
			<ListGroup>
				<ListRow
					icon={EyeIcon}
					title="Show in the public listing"
					trailing={
						<View>
							<Switch
								accessibilityLabel="Show in the public listing"
								value={isPublic}
								onValueChange={setIsPublic}
								trackColor={{
									false: theme.colors.SurfaceMuted,
									true: theme.colors.Primary
								}}
								thumbColor={theme.colors.Surface}
							/>
						</View>
					}
				/>
			</ListGroup>
		</BottomSheet>
	);
}
