import { HeroInk } from '@/components/home/hero-card';
import { Radius, Space } from '@/constants/dimension';
import useThemeStyle from '@/hooks/useThemeStyle';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const HEIGHT = 240;

/** A full-width gradient banner that runs up behind the status bar, for screens that have no photo. */
export default function HeroBanner({ children }: Readonly<{ children: ReactNode }>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.banner, { minHeight: HEIGHT + top, paddingTop: top + 56 }]}>
			<LinearGradient
				colors={theme.isDark ? ['#35609B', '#1B2D4B'] : ['#0A64D6', '#0A3470']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={StyleSheet.absoluteFill}
			/>
			<View style={themeStyle.glow} />
			<View style={themeStyle.content}>{children}</View>
		</View>
	);
}

const styles = () =>
	StyleSheet.create({
		banner: {
			marginHorizontal: -Space.screen,
			marginTop: -12,
			justifyContent: 'flex-end',
			borderBottomLeftRadius: Radius.sheet,
			borderBottomRightRadius: Radius.sheet,
			overflow: 'hidden'
		},
		glow: {
			position: 'absolute',
			top: -60,
			right: -50,
			width: 200,
			height: 200,
			borderRadius: 100,
			backgroundColor: HeroInk.track
		},
		content: { padding: Space.screen, gap: 8 }
	});
