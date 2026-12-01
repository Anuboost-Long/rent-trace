import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import { isDayOutOfBounds, toIsoDate } from '@/utils/calendar-grid';
import { useState } from 'react';
import { View } from 'react-native';

import Calendar from './calendar';

type DatePickerSheetProp = {
	title: string;
	value: string;
	onConfirm: (iso: string) => void;
	onClose: () => void;
	minDate?: string | null;
	maxDate?: string | null;
	/** Shows a Clear button, for a date the form does not need. */
	clearable?: boolean;
};

/** A calendar in a bottom sheet. Nothing changes until the person taps Confirm. */
export default function DatePickerSheet({
	title,
	value,
	onConfirm,
	onClose,
	minDate,
	maxDate,
	clearable = false
}: Readonly<DatePickerSheetProp>) {
	const [picked, setPicked] = useState(value);
	const todayIso = toIsoDate(new Date());
	const todayAllowed = !isDayOutOfBounds(todayIso, { min: minDate, max: maxDate });

	return (
		<BottomSheet
			visible
			title={title}
			onClose={onClose}
			footer={
				<View style={{ gap: 8 }}>
					<View style={{ flexDirection: 'row', gap: 8 }}>
						<Button
							label="Today"
							variant="tonal"
							disable={!todayAllowed}
							buttonStyle={{ flex: 1 }}
							onPress={() => setPicked(todayIso)}
						/>
						<Button
							label="Confirm"
							disable={!picked}
							buttonStyle={{ flex: 2 }}
							onPress={() => {
								onConfirm(picked);
								onClose();
							}}
						/>
					</View>
					{clearable && value ? (
						<Button
							label="Clear date"
							variant="quiet"
							onPress={() => {
								onConfirm('');
								onClose();
							}}
						/>
					) : null}
				</View>
			}
		>
			<Calendar
				key={picked}
				value={picked}
				onSelect={setPicked}
				minDate={minDate}
				maxDate={maxDate}
			/>
		</BottomSheet>
	);
}
