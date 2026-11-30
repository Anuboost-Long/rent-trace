import { Font, SystemFont } from '@/constants/font';
import useTheme from '@/core/theme/theme-context';
import { ThemeColors } from '@/core/theme/theme-types';
import { StyleProp } from 'react-native';

type Styles = {
	[key: string]: StyleProp<any>;
};

export default function useThemeStyle<T extends Styles>(
	styles: (theme: ThemeColors, font: Font, isDark: boolean) => T
) {
	const theme = useTheme();
	const themeStyle = styles(theme.colors, SystemFont, theme.isDark);

	return { theme, themeStyle, font: SystemFont };
}
