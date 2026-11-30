import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

export default function IconTile({
	icon: Glyph,
	size = 40
}: Readonly<{ icon: Icon; size?: number }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.tile, { width: size, height: size, borderRadius: size / 2.8 }]}>
			<Glyph size={size * 0.55} color={theme.colors.Primary} />
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		tile: { backgroundColor: color.PrimarySoft, alignItems: 'center', justifyContent: 'center' }
	});
