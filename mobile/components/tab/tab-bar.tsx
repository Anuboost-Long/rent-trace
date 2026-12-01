import Touchable from '@/components/button/touchable';
import { Radius, TabBarGap, TabBarHeight } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { BottomTabBarProps } from 'expo-router/js-tabs';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const MAX_WIDTH = 440;
const SIDE_MARGIN = 16;

/**
 * The tab bar floats above the content as a rounded pill. It is liquid glass where the device has it
 * and a blur with a soft tint elsewhere. The selected tab sits in a tinted capsule with its label.
 */
export default function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
	const { bottom } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const glass = Platform.OS === 'ios' && isLiquidGlassAvailable();
	const routes = state.routes.filter(
		(route) => (descriptors[route.key].options as { href?: string | null }).href !== null
	);

	const items = routes.map((route) => {
		const { options } = descriptors[route.key];
		const focused = state.routes[state.index].key === route.key;
		const color = focused ? theme.colors.Primary : theme.colors.Text;
		const label = options.title ?? route.name;
		const onPress = () => {
			const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
			if (!focused && !event.defaultPrevented) navigateToTab(route.key);
		};

		return (
			<Touchable
				key={route.key}
				feedback="scale"
				hitSlop={0}
				selected={focused}
				accessibilityRole="tab"
				accessibilityLabel={label}
				onPress={onPress}
				style={[themeStyle.item, focused && themeStyle.itemActive]}
			>
				{options.tabBarIcon?.({ focused, color, size: 24 })}
				<Text style={[themeStyle.label, { color }]} numberOfLines={1}>
					{label}
				</Text>
			</Touchable>
		);
	});

	return (
		<View
			pointerEvents="box-none"
			style={[themeStyle.wrap, { paddingBottom: Math.max(bottom - TabBarGap, TabBarGap) }]}
		>
			<View style={themeStyle.shadow}>
				{glass ? (
					<GlassView
						glassEffectStyle="regular"
						tintColor={theme.isDark ? 'rgba(14,26,46,0.66)' : 'rgba(255,255,255,0.62)'}
						isInteractive
						colorScheme={theme.isDark ? 'dark' : 'light'}
						style={themeStyle.bar}
					>
						<View style={themeStyle.row}>{items}</View>
					</GlassView>
				) : (
					<BlurView
						intensity={60}
						tint={theme.isDark ? 'dark' : 'light'}
						style={[themeStyle.bar, themeStyle.blurTint]}
					>
						<View style={themeStyle.row}>{items}</View>
					</BlurView>
				)}
			</View>
		</View>
	);
}

const styles = (color: ThemeColors, _font: unknown, isDark: boolean) =>
	StyleSheet.create({
		wrap: {
			position: 'absolute',
			left: 0,
			right: 0,
			bottom: 0,
			alignItems: 'center',
			paddingHorizontal: SIDE_MARGIN
		},
		shadow: {
			width: '100%',
			maxWidth: MAX_WIDTH,
			borderRadius: Radius.pill,
			shadowColor: isDark ? '#000000' : '#102749',
			shadowOpacity: isDark ? 0.5 : 0.18,
			shadowRadius: 24,
			shadowOffset: { width: 0, height: 10 },
			elevation: 10
		},
		bar: {
			height: TabBarHeight,
			borderRadius: Radius.pill,
			overflow: 'hidden',
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		blurTint: { backgroundColor: isDark ? 'rgba(23,43,76,0.72)' : 'rgba(255,255,255,0.78)' },
		row: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 6, gap: 4 },
		item: {
			flex: 1,
			height: TabBarHeight - 12,
			borderRadius: Radius.pill,
			alignItems: 'center',
			justifyContent: 'center',
			gap: 2
		},
		itemActive: { backgroundColor: color.PrimarySoft },
		label: { ...Type.caption, fontSize: 11, lineHeight: 14 }
	});
