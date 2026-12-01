import Touchable from '@/components/button/touchable';
import EmptyState from '@/components/common/empty-state';
import SearchInput from '@/components/input/search-input';
import { Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { MagnifyingGlassIcon, XIcon } from 'phosphor-react-native';
import { ReactElement, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type SelectionModalProp<T> = {
	title: string;
	items: T[];
	keyOf: (item: T) => string;
	/** Draws one row; call `choose` when it is tapped. */
	renderItem: (item: T, choose: () => void) => ReactElement;
	onSelect: (item: T) => void;
	onClose: () => void;
	/** When given, a search box filters the list with it. */
	matches?: (item: T, words: string) => boolean;
	searchPlaceholder?: string;
	emptyMessage?: string;
};

/** A full-screen list to choose one thing from, for lists too long for a sheet. Choosing closes it. */
export default function SelectionModal<T>({
	title,
	items,
	keyOf,
	renderItem,
	onSelect,
	onClose,
	matches,
	searchPlaceholder = 'Search',
	emptyMessage = 'Nothing matches.'
}: Readonly<SelectionModalProp<T>>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { top, bottom } = useSafeAreaInsets();
	const [search, setSearch] = useState('');
	const words = search.trim().toLowerCase();
	const shown = words && matches ? items.filter((item) => matches(item, words)) : items;

	return (
		<Modal animationType="slide" statusBarTranslucent onRequestClose={onClose}>
			<View style={[themeStyle.screen, { paddingTop: top + 8, paddingBottom: bottom }]}>
				<View style={themeStyle.header}>
					<Text accessibilityRole="header" style={themeStyle.title} numberOfLines={1}>
						{title}
					</Text>
					<Touchable accessibilityLabel="Close" onPress={onClose} style={themeStyle.close}>
						<XIcon size={22} color={theme.colors.TextSecondary} />
					</Touchable>
				</View>
				{matches ? (
					<View style={themeStyle.search}>
						<SearchInput value={search} onChangeText={setSearch} placeholder={searchPlaceholder} />
					</View>
				) : null}
				<FlatList
					data={shown}
					keyExtractor={keyOf}
					keyboardShouldPersistTaps="handled"
					contentContainerStyle={themeStyle.list}
					ItemSeparatorComponent={() => <View style={themeStyle.gap} />}
					renderItem={({ item }) =>
						renderItem(item, () => {
							onSelect(item);
							onClose();
						})
					}
					ListEmptyComponent={
						<EmptyState icon={MagnifyingGlassIcon} title="No results" message={emptyMessage} />
					}
				/>
			</View>
		</Modal>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: color.Background },
		header: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			paddingLeft: Space.screen,
			paddingRight: 10
		},
		title: { ...Type.title, flex: 1, color: color.Text },
		close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
		search: { paddingHorizontal: Space.screen, paddingVertical: 12 },
		list: { padding: Space.screen, paddingTop: 4 },
		gap: { height: 10 }
	});
