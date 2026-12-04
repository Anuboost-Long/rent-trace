import Touchable from '@/components/button/touchable';
import { MinTouch, Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { MagnifyingGlass, XCircle } from 'phosphor-react-native';
import { StyleSheet, TextInput, View } from 'react-native';

type SearchInputProp = {
	value: string;
	onChangeText: (value: string) => void;
	placeholder: string;
};

export default function SearchInput({
	value,
	onChangeText,
	placeholder
}: Readonly<SearchInputProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={themeStyle.field}>
			<MagnifyingGlass size={20} color={theme.colors.TextSecondary} />
			<TextInput
				style={themeStyle.input}
				value={value}
				onChangeText={onChangeText}
				placeholder={placeholder}
				placeholderTextColor={theme.colors.TextTertiary}
				returnKeyType="search"
				autoCorrect={false}
				accessibilityLabel={placeholder}
				cursorColor={theme.colors.Primary}
			/>
			{value ? (
				<Touchable
					accessibilityLabel="Clear search"
					onPress={() => onChangeText('')}
					style={themeStyle.clear}
				>
					<XCircle size={20} weight="fill" color={theme.colors.TextTertiary} />
				</Touchable>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		field: {
			minHeight: MinTouch,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 10,
			paddingLeft: 14,
			backgroundColor: color.Surface,
			borderRadius: Radius.control,
			borderWidth: 1,
			borderColor: color.Border
		},
		input: { ...Type.body, flex: 1, color: color.Text, paddingVertical: 12 },
		clear: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }
	});
