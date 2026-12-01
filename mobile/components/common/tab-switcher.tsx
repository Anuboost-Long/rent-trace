import Touchable from '@/components/button/touchable';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useEffect, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Animated, {
	Easing,
	interpolate,
	ReduceMotion,
	SharedValue,
	useAnimatedStyle,
	useSharedValue,
	withTiming
} from 'react-native-reanimated';

const INSET = 4;
const HEIGHT = 44;

export type TabItem<T extends string> = {
	value: T;
	label: string;
	/** A count that needs the person's attention, shown as a small badge beside the label. */
	badge?: number;
};

type TabSwitcherProp<T extends string> = {
	tabs: TabItem<T>[];
	value: T;
	onChange: (value: T) => void;
	label: string;
	progress?: SharedValue<number>;
};

type Slot = { x: number; width: number };

export default function TabSwitcher<T extends string>({
	tabs,
	value,
	onChange,
	label,
	progress
}: Readonly<TabSwitcherProp<T>>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [slots, setSlots] = useState<Record<string, Slot>>({});
	const selectedIndex = tabs.findIndex((tab) => tab.value === value);
	const tabIndexes = tabs.map((_, index) => index);
	const tabStarts = tabs.map((tab) => slots[tab.value]?.x ?? 0);
	const tabWidths = tabs.map((tab) => slots[tab.value]?.width ?? 0);

	const selected = useSharedValue(selectedIndex);
	useEffect(() => {
		selected.value = withTiming(selectedIndex, {
			duration: 300,
			easing: Easing.out(Easing.cubic),
			reduceMotion: ReduceMotion.System
		});
	}, [selected, selectedIndex]);

	const pillStyle = useAnimatedStyle(() => {
		const position = progress ? progress.value : selected.value;
		return {
			width: interpolate(position, tabIndexes, tabWidths),
			opacity: tabWidths[selectedIndex] ? 1 : 0,
			transform: [{ translateX: interpolate(position, tabIndexes, tabStarts) }]
		};
	});

	const measure = (key: string) => (event: LayoutChangeEvent) => {
		const { x, width } = event.nativeEvent.layout;
		setSlots((previous) =>
			previous[key]?.x === x && previous[key]?.width === width
				? previous
				: { ...previous, [key]: { x, width } }
		);
	};

	return (
		<View accessibilityRole="tablist" accessibilityLabel={label} style={themeStyle.list}>
			<Animated.View pointerEvents="none" style={[themeStyle.pill, pillStyle]} />
			{tabs.map((tab) => {
				const active = tab.value === value;
				return (
					<View key={tab.value} onLayout={measure(tab.value)} style={themeStyle.slot}>
						<Touchable
							accessibilityRole="tab"
							accessibilityLabel={
								tab.badge ? `${tab.label}, ${tab.badge} need attention` : tab.label
							}
							selected={active}
							feedback="fade"
							haptic
							onPress={() => onChange(tab.value)}
							style={themeStyle.item}
						>
							<Text
								numberOfLines={1}
								style={[
									themeStyle.label,
									{
										color: active ? theme.colors.Primary : theme.colors.TextSecondary
									},
									active && themeStyle.labelActive
								]}
							>
								{tab.label}
							</Text>
							{tab.badge ? (
								<View style={themeStyle.badge}>
									<Text style={themeStyle.badgeText}>{tab.badge > 9 ? '9+' : tab.badge}</Text>
								</View>
							) : null}
						</Touchable>
					</View>
				);
			})}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		list: {
			flexDirection: 'row',
			height: HEIGHT + INSET * 2,
			padding: INSET,
			borderRadius: Radius.pill,
			backgroundColor: color.SurfaceMuted
		},
		slot: { flex: 1 },
		item: {
			flex: 1,
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'center',
			gap: 6,
			paddingHorizontal: 4,
			borderRadius: Radius.pill
		},
		label: { ...Type.callout, fontWeight: '500' },
		labelActive: { fontWeight: '700' },
		pill: {
			position: 'absolute',
			left: 0,
			top: INSET,
			height: HEIGHT,
			borderRadius: Radius.pill,
			backgroundColor: color.PrimarySoft,
			borderWidth: 1,
			borderColor: color.Primary
		},
		badge: {
			minWidth: 18,
			height: 18,
			paddingHorizontal: 5,
			borderRadius: 9,
			backgroundColor: color.Danger,
			alignItems: 'center',
			justifyContent: 'center'
		},
		badgeText: {
			...Type.caption,
			fontSize: 11,
			lineHeight: 14,
			color: color.OnPrimary
		}
	});
