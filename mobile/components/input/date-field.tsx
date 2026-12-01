import Touchable from '@/components/button/touchable';
import FieldError from '@/components/common/field-error';
import DatePickerSheet from '@/components/date/date-picker-sheet';
import { MinTouch, Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { formatLongDate } from '@/utils/date-helper';
import { CalendarBlankIcon, CaretDownIcon, XCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type DateFieldProp = {
	label: string;
	/** A date as year-month-day, or empty when none is chosen. */
	value: string;
	onChange: (iso: string) => void;
	errorMessage?: string;
	helperText?: string;
	minDate?: string | null;
	maxDate?: string | null;
	/** Lets the person clear the date again. */
	clearable?: boolean;
	placeholder?: string;
};

/** Looks like the text inputs but opens a calendar, so a date is picked and never typed. */
export default function DateField({
	label,
	value,
	onChange,
	errorMessage,
	helperText,
	minDate,
	maxDate,
	clearable = false,
	placeholder = 'Choose a date'
}: Readonly<DateFieldProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [open, setOpen] = useState(false);

	return (
		<View>
			<Text style={themeStyle.label}>{label}</Text>
			<Touchable
				accessibilityRole="button"
				accessibilityLabel={`${label}, ${value ? formatLongDate(value) : 'not chosen'}`}
				feedback="row"
				hitSlop={0}
				onPress={() => setOpen(true)}
				style={[themeStyle.field, Boolean(errorMessage) && themeStyle.invalid]}
			>
				<CalendarBlankIcon size={20} color={theme.colors.TextTertiary} />
				<Text style={[themeStyle.value, !value && themeStyle.placeholder]} numberOfLines={1}>
					{value ? formatLongDate(value) : placeholder}
				</Text>
				{clearable && value ? (
					<Touchable
						accessibilityLabel={`Clear ${label}`}
						hitSlop={8}
						onPress={() => onChange('')}
						style={themeStyle.clear}
					>
						<XCircleIcon size={22} color={theme.colors.TextTertiary} weight="fill" />
					</Touchable>
				) : (
					<CaretDownIcon size={16} color={theme.colors.TextTertiary} weight="bold" />
				)}
			</Touchable>
			{helperText && !errorMessage ? <Text style={themeStyle.helper}>{helperText}</Text> : null}
			<FieldError message={errorMessage} />
			{open ? (
				<DatePickerSheet
					title={label}
					value={value}
					minDate={minDate}
					maxDate={maxDate}
					clearable={clearable}
					onConfirm={onChange}
					onClose={() => setOpen(false)}
				/>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors, _font: unknown, isDark: boolean) =>
	StyleSheet.create({
		label: { ...Type.callout, fontWeight: '500', color: color.Text, marginBottom: 8 },
		field: {
			minHeight: MinTouch + 4,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 10,
			paddingHorizontal: 16,
			backgroundColor: color.Surface,
			borderRadius: Radius.control,
			borderWidth: 1,
			borderColor: isDark ? 'rgba(255,255,255,0.3)' : 'rgba(16,40,66,0.32)'
		},
		invalid: { borderColor: color.Danger },
		value: { ...Type.body, flex: 1, color: color.Text },
		placeholder: { color: color.TextTertiary },
		clear: { marginRight: -6 },
		helper: { ...Type.footnote, color: color.TextSecondary, marginTop: 6 }
	});
