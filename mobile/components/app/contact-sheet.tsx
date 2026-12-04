import { ListingUnit } from '@/@types/listing/type';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Chip from '@/components/common/chip';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useContactRequestForm from '@/hooks/useContactRequestForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

type ContactSheetProp = {
	visible: boolean;
	listingId: number;
	units: ListingUnit[];
	onClose: () => void;
};

export default function ContactSheet({
	visible,
	listingId,
	units,
	onClose
}: Readonly<ContactSheetProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const form = useContactRequestForm(listingId, onClose);

	return (
		<BottomSheet
			visible={visible}
			title="Request contact"
			onClose={onClose}
			footer={<Button label="Send request" pending={form.pending} onPress={form.submit} />}
		>
			{form.failure && !form.error ? <Banner title={form.failure} /> : null}
			{units.length > 1 ? (
				<View style={themeStyle.group}>
					<Text style={themeStyle.heading}>Which unit? (optional)</Text>
					<View style={themeStyle.chips}>
						<Chip
							label="Any unit"
							selected={form.unitId === null}
							onPress={() => form.setUnitId(null)}
						/>
						{units.map((unit) => (
							<Chip
								key={unit.id}
								label={unit.name}
								selected={form.unitId === unit.id}
								onPress={() => form.setUnitId(unit.id)}
							/>
						))}
					</View>
				</View>
			) : null}
			<LabelInput
				label="Message"
				value={form.message}
				onChangeText={form.setMessage}
				errorMessage={form.error || undefined}
				helperText="The landlord sees your message and name. Your email and phone are shared only if they accept."
				isMultiline
				maxLength={form.maxLength}
				autoCapitalize="sentences"
			/>
		</BottomSheet>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		group: { gap: 12 },
		heading: { ...Type.headline, color: color.Text },
		chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
	});
