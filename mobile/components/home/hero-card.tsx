import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export const HeroInk = {
	primary: '#FFFFFF',
	secondary: 'rgba(255,255,255,0.74)',
	track: 'rgba(255,255,255,0.22)',
	divider: 'rgba(255,255,255,0.12)'
};

type HeroCardProp = { children: ReactNode; onPress?: () => void; accessibilityLabel?: string };

/** The one loud element on a Home screen: a deep-blue gradient that reads the same in light and dark. */
export default function HeroCard({
	children,
	onPress,
	accessibilityLabel
}: Readonly<HeroCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const body = (
		<>
			<LinearGradient
				colors={theme.isDark ? ['#35609B', '#1B2D4B'] : ['#0A64D6', '#0A3470']}
				start={{ x: 0, y: 0 }}
				end={{ x: 1, y: 1 }}
				style={StyleSheet.absoluteFill}
			/>
			<View style={themeStyle.glowTop} />
			<View style={themeStyle.glowBottom} />
			<View style={themeStyle.content}>{children}</View>
		</>
	);
	if (!onPress) return <View style={themeStyle.shell}>{body}</View>;
	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			onPress={onPress}
			accessibilityLabel={accessibilityLabel}
			style={themeStyle.shell}
		>
			{body}
		</Touchable>
	);
}

export function HeroStat({ label, value }: Readonly<{ label: string; value: string | number }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.stat}>
			<Text style={themeStyle.statValue}>{value}</Text>
			<Text style={themeStyle.statLabel}>{label}</Text>
		</View>
	);
}

export function HeroStats({ children }: Readonly<{ children: ReactNode }>) {
	const { themeStyle } = useThemeStyle(styles);
	return <View style={themeStyle.stats}>{children}</View>;
}

export function HeroProgress({ fraction }: Readonly<{ fraction: number }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.track}>
			<View style={[themeStyle.fill, { width: `${Math.round(Math.min(1, fraction) * 100)}%` }]} />
		</View>
	);
}

const styles = (_color: ThemeColors) =>
	StyleSheet.create({
		shell: { borderRadius: Radius.sheet, overflow: 'hidden' },
		content: { padding: 22, gap: 16 },
		glowTop: {
			position: 'absolute',
			top: -70,
			right: -50,
			width: 200,
			height: 200,
			borderRadius: 100,
			backgroundColor: 'rgba(255,255,255,0.09)'
		},
		glowBottom: {
			position: 'absolute',
			bottom: -90,
			left: -60,
			width: 220,
			height: 220,
			borderRadius: 110,
			backgroundColor: 'rgba(255,255,255,0.05)'
		},
		stats: {
			flexDirection: 'row',
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: HeroInk.divider,
			paddingTop: 14
		},
		stat: { flex: 1, gap: 2 },
		statValue: { ...Type.title, color: HeroInk.primary },
		statLabel: { ...Type.caption, color: HeroInk.secondary },
		track: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: HeroInk.track },
		fill: { height: 8, borderRadius: 4, backgroundColor: HeroInk.primary }
	});
