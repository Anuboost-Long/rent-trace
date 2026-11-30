import Touchable from '@/components/button/touchable';
import { Dimension } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { CaretLeft, X } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type HeaderProp = {
	title?: string;
	/** Shows a close button instead of a back arrow when this is the first screen of a modal flow. */
	closeAtRoot?: boolean;
	hasBack?: boolean;
};

/** The header every stack navigator renders. Screens only set `options.title`. */
export default function Header({
	title,
	closeAtRoot = false,
	hasBack = true
}: Readonly<HeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const Glyph = closeAtRoot && !hasBack ? X : CaretLeft;

	return (
		<View style={[themeStyle.container, { paddingTop: top }]}>
			<View style={themeStyle.row}>
				<Touchable
					accessibilityLabel={closeAtRoot && !hasBack ? 'Close' : 'Back'}
					onPress={NavigationHelper.back}
					style={themeStyle.button}
				>
					<Glyph size={24} color={theme.colors.Text} />
				</Touchable>
				<Text accessibilityRole="header" numberOfLines={1} style={themeStyle.title}>
					{title}
				</Text>
				<View style={themeStyle.button} />
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		container: { backgroundColor: color.Background },
		row: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			flexDirection: 'row',
			alignItems: 'center',
			minHeight: 48,
			paddingHorizontal: 8
		},
		button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
		title: { ...Type.headline, color: color.Text, flex: 1, textAlign: 'center' }
	});
