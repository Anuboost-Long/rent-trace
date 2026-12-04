import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Touchable from '@/components/button/touchable';
import IconTile from '@/components/common/icon-tile';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CaretUpDownIcon, CheckIcon, HouseLineIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type ScopeItem = {
	id: number;
	title: string;
	subtitle: string;
	unitId: number;
	current: boolean;
};

type RecordsScopeProp = {
	items: ScopeItem[];
	selectedId: number | null;
	onSelect: (id: number) => void;
};

export default function RecordsScope({ items, selectedId, onSelect }: Readonly<RecordsScopeProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [open, setOpen] = useState(false);
	const selected = items.find((item) => item.id === selectedId);
	if (!selected) return null;
	const canSwitch = items.length > 1;

	return (
		<>
			<Touchable
				onPress={canSwitch ? () => setOpen(true) : undefined}
				accessibilityRole={canSwitch ? 'button' : undefined}
				accessibilityLabel={`Records for ${selected.title}${canSwitch ? '. Change tenancy' : ''}`}
				style={themeStyle.card}
			>
				<IconTile icon={HouseLineIcon} size={44} />
				<View style={themeStyle.text}>
					<Text style={themeStyle.eyebrow}>Records for</Text>
					<Text style={themeStyle.title} numberOfLines={1}>
						{selected.title}
					</Text>
					<Text style={themeStyle.subtitle} numberOfLines={1}>
						{selected.subtitle}
					</Text>
				</View>
				{canSwitch ? <CaretUpDownIcon size={20} color={theme.colors.TextSecondary} /> : null}
			</Touchable>
			<BottomSheet visible={open} title="Choose a tenancy" onClose={() => setOpen(false)}>
				<ListGroup>
					{items.map((item) => (
						<ListRow
							key={item.id}
							title={item.title}
							subtitle={item.subtitle}
							trailing={
								item.id === selectedId ? (
									<CheckIcon size={20} color={theme.colors.Primary} weight="bold" />
								) : undefined
							}
							onPress={() => {
								onSelect(item.id);
								setOpen(false);
							}}
						/>
					))}
				</ListGroup>
			</BottomSheet>
		</>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			padding: 14,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		text: { flex: 1, minWidth: 0, gap: 1 },
		eyebrow: { ...Type.footnote, color: color.TextSecondary },
		title: { ...Type.headline, color: color.Text },
		subtitle: { ...Type.footnote, color: color.TextSecondary }
	});
