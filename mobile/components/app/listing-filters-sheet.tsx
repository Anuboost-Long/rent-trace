import { ListingFilters } from '@/@types/listing/type';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Chip from '@/components/common/chip';
import LabelInput from '@/components/input/label-input';
import { SortOptions } from '@/constants/resources/listing-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type FiltersSheetProp = {
	visible: boolean;
	filters: ListingFilters;
	onApply: (
		next: Pick<ListingFilters, 'min_rent' | 'max_rent' | 'sort'>
	) => void | Promise<unknown>;
	onClose: () => void;
};

const digits = (value: string) => value.replace(/[^0-9]/g, '');

export default function ListingFiltersSheet({
	visible,
	filters,
	onApply,
	onClose
}: Readonly<FiltersSheetProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [min, setMin] = useState(filters.min_rent);
	const [max, setMax] = useState(filters.max_rent);
	const [sort, setSort] = useState(filters.sort);
	const reversed = min !== '' && max !== '' && Number(min) > Number(max);

	const apply = async () => {
		await onApply({ min_rent: min, max_rent: max, sort });
		onClose();
	};

	return (
		<BottomSheet
			visible={visible}
			title="Filters"
			onClose={onClose}
			footer={
				<>
					<Button label="Show rentals" disable={reversed} onPress={apply} />
					<Button
						label="Clear filters"
						variant="quiet"
						onPress={() => {
							setMin('');
							setMax('');
							setSort('newest');
						}}
					/>
				</>
			}
		>
			<View style={themeStyle.group}>
				<Text style={themeStyle.heading}>Rent per week</Text>
				<View style={themeStyle.pair}>
					<View style={themeStyle.half}>
						<LabelInput
							label="Minimum"
							value={min}
							onChangeText={(value) => setMin(digits(value))}
							keyboardType="number-pad"
							helperText="For example 300"
						/>
					</View>
					<View style={themeStyle.half}>
						<LabelInput
							label="Maximum"
							value={max}
							onChangeText={(value) => setMax(digits(value))}
							keyboardType="number-pad"
							helperText="For example 650"
							errorMessage={reversed ? 'Must be more than the minimum.' : undefined}
						/>
					</View>
				</View>
			</View>
			<View style={themeStyle.group}>
				<Text style={themeStyle.heading}>Sort by</Text>
				<View style={themeStyle.chips}>
					{SortOptions.map((option) => (
						<Chip
							key={option.value}
							label={option.label}
							selected={sort === option.value}
							onPress={() => setSort(option.value)}
						/>
					))}
				</View>
			</View>
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		group: { gap: 12 },
		heading: { ...Type.headline, color: color.Text },
		pair: { flexDirection: 'row', gap: 12 },
		half: { flex: 1 },
		chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
	});
