import { Dimension, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabHeaderProp = { name: string };

/** The large-title header the tab navigator renders for Tenancy, Alerts and Profile. */
export default function TabHeader({ name }: Readonly<TabHeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.container, { paddingTop: top + 12 }]}>
			<View style={themeStyle.inner}>
				<Text accessibilityRole="header" style={themeStyle.title}>
					{name}
				</Text>
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		container: { backgroundColor: color.Background, paddingBottom: 12 },
		inner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen
		},
		title: { ...Type.largeTitle, color: color.Text }
	});
