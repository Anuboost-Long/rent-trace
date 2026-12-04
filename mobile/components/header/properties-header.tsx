import Touchable from '@/components/button/touchable';
import BrandMark from '@/components/common/brand-mark';
import Chip from '@/components/common/chip';
import FadingScroll from '@/components/common/fading-scroll';
import SearchInput from '@/components/input/search-input';
import { Dimension, Space } from '@/constants/dimension';
import { PropertyStatusLabel } from '@/constants/resources/landlord-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { PlusIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NotificationBell from './notification-bell';

const COMPACT_CONTENT_HEIGHT = 120;
const EXPANDED_CONTENT_HEIGHT = 258;
const COLLAPSE_DISTANCE = EXPANDED_CONTENT_HEIGHT - COMPACT_CONTENT_HEIGHT;
const CONTROLS_COLLAPSE_OFFSET = 88;

const STATUS_CHIPS = [
	{ value: '', label: 'All' },
	...Object.entries(PropertyStatusLabel).map(([value, label]) => ({ value, label }))
];

export const propertiesHeaderHeight = (top: number) => top + EXPANDED_CONTENT_HEIGHT;

type PropertiesHeaderProp = {
	scrollY: SharedValue<number>;
	summary: string;
	searchText: string;
	onSearchChange: (value: string) => void;
	selectedStatus: string;
	onStatusChange: (status: string) => void;
	onAdd?: () => void;
};

export default function PropertiesHeader({
	scrollY,
	summary,
	searchText,
	onSearchChange,
	selectedStatus,
	onStatusChange,
	onAdd
}: Readonly<PropertiesHeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const expandedHeight = propertiesHeaderHeight(top);
	const headerStyle = useAnimatedStyle(() => ({
		height: interpolate(
			scrollY.value,
			[0, COLLAPSE_DISTANCE],
			[expandedHeight, top + COMPACT_CONTENT_HEIGHT],
			Extrapolation.CLAMP
		)
	}));
	const brandStyle = useAnimatedStyle(() => ({
		transform: [
			{
				scale: interpolate(scrollY.value, [0, COLLAPSE_DISTANCE], [1, 0.72], Extrapolation.CLAMP)
			},
			{
				translateY: interpolate(scrollY.value, [0, COLLAPSE_DISTANCE], [0, -2], Extrapolation.CLAMP)
			}
		]
	}));
	const titleStyle = useAnimatedStyle(() => ({
		opacity: interpolate(scrollY.value, [0, COLLAPSE_DISTANCE / 2], [1, 0], Extrapolation.CLAMP),
		transform: [
			{
				translateY: interpolate(
					scrollY.value,
					[0, COLLAPSE_DISTANCE],
					[0, -12],
					Extrapolation.CLAMP
				)
			}
		]
	}));
	const chipsStyle = useAnimatedStyle(() => ({
		opacity: interpolate(scrollY.value, [0, COLLAPSE_DISTANCE / 2], [1, 0], Extrapolation.CLAMP),
		transform: [
			{
				translateY: interpolate(
					scrollY.value,
					[0, COLLAPSE_DISTANCE],
					[0, -16],
					Extrapolation.CLAMP
				)
			}
		]
	}));
	const controlsStyle = useAnimatedStyle(() => ({
		transform: [
			{
				translateY: interpolate(
					scrollY.value,
					[0, COLLAPSE_DISTANCE],
					[0, -CONTROLS_COLLAPSE_OFFSET],
					Extrapolation.CLAMP
				)
			}
		]
	}));

	return (
		<Animated.View style={[themeStyle.container, { paddingTop: top + 8 }, headerStyle]}>
			<View style={themeStyle.inner}>
				<View style={themeStyle.brandRow}>
					<Animated.View style={brandStyle}>
						<BrandMark height={34} />
					</Animated.View>
					<View style={themeStyle.actions}>
						{onAdd ? (
							<Touchable accessibilityLabel="New property" onPress={onAdd} style={themeStyle.add}>
								<PlusIcon size={22} color={theme.colors.OnPrimary} weight="bold" />
							</Touchable>
						) : null}
						<NotificationBell />
					</View>
				</View>
				<Animated.View style={[themeStyle.titleBlock, titleStyle]}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Your properties
					</Text>
					<Text style={themeStyle.summary} numberOfLines={1}>
						{summary}
					</Text>
				</Animated.View>
				<Animated.View style={[themeStyle.controls, controlsStyle]}>
					<SearchInput
						value={searchText}
						onChangeText={onSearchChange}
						placeholder="Search address or name"
					/>
					<Animated.View style={chipsStyle}>
						<FadingScroll>
							{STATUS_CHIPS.map((chip) => (
								<Chip
									key={chip.value || 'all'}
									label={chip.label}
									selected={selectedStatus === chip.value}
									onPress={() => onStatusChange(chip.value)}
								/>
							))}
						</FadingScroll>
					</Animated.View>
				</Animated.View>
			</View>
		</Animated.View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		container: {
			position: 'absolute',
			top: 0,
			left: 0,
			right: 0,
			zIndex: 10,
			overflow: 'hidden',
			backgroundColor: color.Background
		},
		inner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			gap: 18
		},
		brandRow: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			minHeight: 44
		},
		actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
		add: {
			width: 44,
			height: 44,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: 22,
			backgroundColor: color.Primary
		},
		titleBlock: { gap: 2 },
		title: { ...Type.largeTitle, color: color.Text },
		summary: { ...Type.callout, color: color.TextSecondary },
		controls: { gap: 12 }
	});
