import { LandlordUnit } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import { handleCreateUnit, handleUpdateUnit } from '@/api/services/landlord/property-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import FieldError from '@/components/common/field-error';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import SegmentedControl from '@/components/common/segmented-control';
import LabelInput from '@/components/input/label-input';
import TypeTiles from '@/components/input/type-tiles';
import { Radius } from '@/constants/dimension';
import {
	RentFrequencyLabel,
	UnitTypeLabel,
	options
} from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { CurrencyDollarIcon, EyeIcon, MinusIcon, PlusIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

type UnitSheetProp = {
	propertyId: number;
	unit?: LandlordUnit;
	onClose: () => void;
};

export default function UnitSheet({ propertyId, unit, onClose }: Readonly<UnitSheetProp>) {
	const { theme, themeStyle } = useThemeStyle(styles);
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

	const people = Number(max) || 0;
	const setPeople = (next: number) => {
		setMax(next > 0 ? String(next) : '');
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

			<View style={themeStyle.group}>
				<SectionTitle title="About the unit" />
				<TypeTiles
					label="Kind of unit"
					options={options(UnitTypeLabel)}
					value={type}
					onChange={clear(setType)}
					errorMessage={errors.unit_type}
					columns={3}
				/>
				<View style={themeStyle.pair}>
					<View style={themeStyle.wide}>
						<LabelInput
							label="Name"
							value={name}
							onChangeText={clear(setName)}
							errorMessage={errors.name}
						/>
					</View>
					<View style={themeStyle.narrow}>
						<LabelInput
							label="Number"
							value={number}
							onChangeText={clear(setNumber)}
							errorMessage={errors.unit_number}
						/>
					</View>
				</View>
				<LabelInput
					label="Description (optional)"
					value={description}
					onChangeText={clear(setDescription)}
					errorMessage={errors.description}
					isMultiline
				/>
			</View>

			<View style={themeStyle.group}>
				<SectionTitle title="Rent and people" />
				<LabelInput
					label="Rent (optional)"
					value={rent}
					onChangeText={clear(setRent)}
					errorMessage={errors.rent_amount}
					keyboardType="decimal-pad"
					icon={CurrencyDollarIcon}
				/>
				<View style={themeStyle.group}>
					<Text style={themeStyle.label}>Rent is paid</Text>
					<SegmentedControl
						label="How often rent is paid"
						options={options(RentFrequencyLabel)}
						value={frequency as 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY'}
						onChange={clear(setFrequency)}
					/>
				</View>
				<View style={themeStyle.stepper}>
					<View style={themeStyle.stepperText}>
						<Text style={themeStyle.stepperTitle}>Most people who can live here</Text>
						<Text style={themeStyle.label}>{people > 0 ? `Up to ${people}` : 'No limit set'}</Text>
					</View>
					<Touchable
						accessibilityLabel="Fewer people"
						disabled={people === 0}
						feedback="scale"
						onPress={() => setPeople(people - 1)}
						style={[themeStyle.step, people === 0 && themeStyle.stepOff]}
					>
						<MinusIcon size={20} color={theme.colors.Text} weight="bold" />
					</Touchable>
					<Text style={themeStyle.count}>{people}</Text>
					<Touchable
						accessibilityLabel="More people"
						disabled={people >= MAX_PEOPLE}
						feedback="scale"
						onPress={() => setPeople(people + 1)}
						style={[themeStyle.step, people >= MAX_PEOPLE && themeStyle.stepOff]}
					>
						<PlusIcon size={20} color={theme.colors.Text} weight="bold" />
					</Touchable>
				</View>
				{errors.max_occupants ? <FieldError message={errors.max_occupants} /> : null}
			</View>

			<ListGroup>
				<ListRow
					icon={EyeIcon}
					title="Show in the public listing"
					subtitle="People can find this unit when it is available to rent."
					trailing={
						<Switch
							accessibilityLabel="Show in the public listing"
							value={isPublic}
							onValueChange={setIsPublic}
							trackColor={{ false: theme.colors.SurfaceMuted, true: theme.colors.Primary }}
							thumbColor={theme.colors.Surface}
						/>
					}
				/>
			</ListGroup>
		</BottomSheet>
	);
}

const MAX_PEOPLE = 20;

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		group: { gap: 14 },
		pair: { flexDirection: 'row', gap: 12 },
		wide: { flex: 2 },
		narrow: { flex: 1 },
		label: { ...Type.footnote, color: color.TextSecondary },
		stepper: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 10,
			padding: 12,
			borderRadius: Radius.control,
			backgroundColor: color.Surface,
			borderWidth: 1,
			borderColor: color.Border
		},
		stepperText: { flex: 1, gap: 2 },
		stepperTitle: { ...Type.callout, fontWeight: '500', color: color.Text },
		step: {
			width: 44,
			height: 44,
			borderRadius: 22,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.SurfaceMuted
		},
		stepOff: { opacity: 0.35 },
		count: { ...Type.title, minWidth: 28, textAlign: 'center', color: color.Text }
	});
