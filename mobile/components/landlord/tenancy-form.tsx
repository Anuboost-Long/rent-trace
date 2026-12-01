import { LandlordTenancyDetail, PropertySummary } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import {
	handleGetLandlordProperties,
	handleGetLandlordProperty
} from '@/api/services/landlord/action';
import { LandlordPropertiesAtom, LandlordPropertyAtom } from '@/api/services/landlord/jotai';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import Container from '@/components/common/container';
import FadingScroll from '@/components/common/fading-scroll';
import IconTile from '@/components/common/icon-tile';
import SectionTitle from '@/components/common/section-title';
import SegmentedControl from '@/components/common/segmented-control';
import StatusPill from '@/components/common/status-pill';
import LabelInput from '@/components/input/label-input';
import {
	OccupancyLabel,
	OccupancyTone,
	RentFrequencyLabel,
	UnitTypeLabel,
	options
} from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePropertyCover from '@/hooks/usePropertyCover';
import useThemeStyle from '@/hooks/useThemeStyle';
import { addDays, addMonths, firstOfNextMonth, isoToday } from '@/utils/date-helper';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { monthlyRent } from '@/utils/rent-helper';
import { useAtomValue } from 'jotai';
import { CurrencyDollarIcon, DoorIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ChoiceCard from './choice-card';
import PropertyPhoto from './property-photo';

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
	const { themeStyle: styles } = useThemeStyle(themedStyles);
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
	const [changingProperty, setChangingProperty] = useState(false);

	useEffect(() => {
		if (!editing && properties.items.length === 0) void handleGetLandlordProperties({});
	}, [editing, properties.items.length]);

	useEffect(() => {
		if (initialPropertyId) void handleGetLandlordProperty(initialPropertyId);
	}, [initialPropertyId]);

	const chooseProperty = (value: string) => {
		setPropertyId(value);
		setChangingProperty(false);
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
	const chosenProperty = properties.items.find((item) => String(item.id) === propertyId);
	const showPropertyList = !chosenProperty || changingProperty;
	const weeklyRent = (monthlyRent(rentShown, frequencyShown) * 12) / 52;
	const suggestedBonds = [2, 4].map((weeks) => ({
		weeks,
		amount: (Math.round(weeklyRent * weeks * 100) / 100).toString()
	}));
	const leaseLengths = [
		{ label: '6 months', months: 6 },
		{ label: '12 months', months: 12 },
		{ label: '2 years', months: 24 }
	];
	const startReady = DATE.test(start.trim());
	const setLease = (months: number) => {
		const from = startReady ? start.trim() : isoToday();
		if (!startReady) setStart(from);
		setEnd(addMonths(from, months));
		setErrors({});
	};

	return (
		<Container edges={['bottom']} footer={<Button label={submitLabel} onPress={submit} />}>
			{errors.form && !fieldError ? <Banner title={errors.form} /> : null}

			{editing ? null : (
				<View style={styles.group}>
					<SectionTitle title="What is being rented" />
					{properties.items.length === 0 && !properties.loading ? (
						<Text style={styles.note}>Add a property and a unit first.</Text>
					) : showPropertyList ? (
						<View accessibilityRole="radiogroup" style={styles.list}>
							{properties.items.map((property) => (
								<PropertyChoice
									key={property.id}
									property={property}
									selected={String(property.id) === propertyId}
									onPress={() => chooseProperty(String(property.id))}
								/>
							))}
						</View>
					) : (
						<View style={styles.list}>
							<PropertyChoice property={chosenProperty} selected onPress={() => undefined} />
							{properties.items.length > 1 ? (
								<Chip
									label="Choose a different property"
									onPress={() => setChangingProperty(true)}
								/>
							) : null}
						</View>
					)}
					{propertyId ? (
						units.length === 0 ? (
							<Text style={styles.note}>This property has no units yet. Add one first.</Text>
						) : (
							<View style={styles.list}>
								<Text style={styles.label}>Which unit</Text>
								<View accessibilityRole="radiogroup" style={styles.list}>
									{units.map((unit) => (
										<ChoiceCard
											key={unit.id}
											title={unit.name}
											subtitle={[
												UnitTypeLabel[unit.unit_type] ?? unit.unit_type,
												unit.rent_amount
													? `$${Number(unit.rent_amount).toLocaleString('en-AU')} ${RentFrequencyLabel[unit.rent_frequency ?? 'WEEKLY'].toLowerCase()}`
													: 'Rent not set'
											].join(' · ')}
											leading={<IconTile icon={DoorIcon} size={44} />}
											trailing={
												<StatusPill
													label={OccupancyLabel[unit.occupancy_status]}
													tone={OccupancyTone[unit.occupancy_status]}
												/>
											}
											selected={String(unit.id) === chosenUnitId}
											onPress={() => chooseUnit(String(unit.id))}
										/>
									))}
								</View>
								{(errors.unit ?? errors.property_unit_id) ? (
									<Text style={styles.error}>{errors.unit ?? errors.property_unit_id}</Text>
								) : null}
							</View>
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
					helperText="Type it as year-month-day, or use a shortcut."
					keyboardType="numbers-and-punctuation"
				/>
				<FadingScroll>
					<Chip
						label="Today"
						selected={start === isoToday()}
						onPress={() => setStart(isoToday())}
					/>
					<Chip
						label="In a week"
						selected={start === addDays(isoToday(), 7)}
						onPress={() => setStart(addDays(isoToday(), 7))}
					/>
					<Chip
						label="Next month"
						selected={start === firstOfNextMonth()}
						onPress={() => setStart(firstOfNextMonth())}
					/>
				</FadingScroll>
				<LabelInput
					label="End date (optional)"
					value={end}
					onChangeText={clear(setEnd)}
					errorMessage={errors.end_date}
					helperText="Leave empty for a lease with no end date."
					keyboardType="numbers-and-punctuation"
				/>
				<FadingScroll>
					{leaseLengths.map((length) => (
						<Chip
							key={length.label}
							label={length.label}
							selected={startReady && end === addMonths(start.trim(), length.months)}
							onPress={() => setLease(length.months)}
						/>
					))}
					<Chip label="No end date" selected={!end.trim()} onPress={() => setEnd('')} />
				</FadingScroll>
			</View>

			<View style={styles.group}>
				<SectionTitle title="Rent and bond" />
				<LabelInput
					label="Rent (optional)"
					value={rentShown}
					onChangeText={clear(setRent)}
					errorMessage={errors.rent_amount}
					keyboardType="decimal-pad"
					icon={CurrencyDollarIcon}
				/>
				<View style={styles.list}>
					<Text style={styles.label}>Rent is paid</Text>
					<SegmentedControl
						label="How often rent is paid"
						options={options(RentFrequencyLabel)}
						value={frequencyShown as 'WEEKLY' | 'FORTNIGHTLY' | 'MONTHLY'}
						onChange={clear(setFrequency)}
					/>
				</View>
				<LabelInput
					label="Bond (optional)"
					value={bond}
					onChangeText={clear(setBond)}
					errorMessage={errors.bond_amount}
					keyboardType="decimal-pad"
					icon={CurrencyDollarIcon}
					helperText={
						editing
							? 'A higher rent or bond on a running tenancy needs every tenant to approve.'
							: undefined
					}
				/>
				{weeklyRent > 0 ? (
					<FadingScroll>
						{suggestedBonds.map((suggestion) => (
							<Chip
								key={suggestion.weeks}
								label={`${suggestion.weeks} weeks' rent`}
								selected={bond === suggestion.amount}
								onPress={() => clear(setBond)(suggestion.amount)}
							/>
						))}
					</FadingScroll>
				) : null}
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

function PropertyChoice({
	property,
	selected,
	onPress
}: Readonly<{ property: PropertySummary; selected: boolean; onPress: () => void }>) {
	const { themeStyle: styles } = useThemeStyle(themedStyles);
	const cover = usePropertyCover(property.id);
	const name = property.property_name ?? property.address_line_1;
	return (
		<ChoiceCard
			title={name}
			subtitle={`${property.address_line_1}, ${property.suburb} ${property.state}`}
			leading={
				<View style={styles.thumb}>
					<PropertyPhoto propertyId={property.id} file={cover} label={name} shade={0} />
				</View>
			}
			selected={selected}
			onPress={onPress}
		/>
	);
}

const themedStyles = (color: ThemeColors) =>
	StyleSheet.create({
		group: { gap: 14 },
		list: { gap: 10 },
		thumb: { width: 56, height: 56, borderRadius: 14, overflow: 'hidden' },
		label: { ...Type.footnote, color: color.TextSecondary },
		note: { ...Type.callout, color: color.TextSecondary },
		error: { ...Type.footnote, color: color.Danger }
	});
