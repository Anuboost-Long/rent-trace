import Touchable from '@/components/button/touchable';
import BrandMark from '@/components/common/brand-mark';
import Chip from '@/components/common/chip';
import FadingScroll from '@/components/common/fading-scroll';
import SearchInput from '@/components/input/search-input';
import { Dimension, Space } from '@/constants/dimension';
import { TypeChips } from '@/constants/resources/listing-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { SlidersHorizontal, UserCircle } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NotificationBell from './notification-bell';

const COMPACT_CONTENT_HEIGHT = 120;
const EXPANDED_CONTENT_HEIGHT = 236;
const COLLAPSE_DISTANCE = EXPANDED_CONTENT_HEIGHT - COMPACT_CONTENT_HEIGHT;
const CONTROLS_COLLAPSE_OFFSET = 66;

export const exploreHeaderHeight = (top: number) => top + EXPANDED_CONTENT_HEIGHT;

type ExploreHeaderProp = {
	scrollY: SharedValue<number>;
	searchText: string;
	onSearchChange: (value: string) => void;
	filterCount: number;
	onFilterPress: () => void;
	selectedType: string;
	onTypeChange: (type: string) => void;
};

export default function ExploreHeader({
	scrollY,
	searchText,
	onSearchChange,
	filterCount,
	onFilterPress,
	selectedType,
	onTypeChange
}: Readonly<ExploreHeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const { isAuthenticated } = useSession();
	const expandedHeight = exploreHeaderHeight(top);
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
	const typesStyle = useAnimatedStyle(() => ({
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

	return (
		<Animated.View style={[themeStyle.container, { paddingTop: top + 8 }, headerStyle]}>
			<View style={themeStyle.inner}>
				<View style={themeStyle.brandRow}>
					<Animated.View style={brandStyle}>
						<BrandMark height={34} />
					</Animated.View>
					<View style={themeStyle.actions}>
						{isAuthenticated ? null : (
							<Touchable
								accessibilityLabel="Log in"
								onPress={() => NavigationHelper.login()}
								style={themeStyle.login}
							>
								<UserCircle size={24} color={theme.colors.Text} />
							</Touchable>
						)}
						<NotificationBell />
					</View>
				</View>
				<Animated.View style={[themeStyle.titleBlock, titleStyle]}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Find a rental
					</Text>
				</Animated.View>
				<Animated.View style={[themeStyle.controls, controlsStyle]}>
					<View style={themeStyle.searchRow}>
						<View style={themeStyle.search}>
							<SearchInput
								value={searchText}
								onChangeText={onSearchChange}
								placeholder="Suburb, postcode or name"
							/>
						</View>
						<Touchable
							accessibilityLabel={filterCount > 0 ? `Filters, ${filterCount} active` : 'Filters'}
							onPress={onFilterPress}
							style={[themeStyle.filter, filterCount > 0 && themeStyle.filterActive]}
						>
							<SlidersHorizontal
								size={20}
								color={filterCount > 0 ? theme.colors.Primary : theme.colors.TextSecondary}
							/>
						</Touchable>
					</View>
					<Animated.View style={typesStyle}>
						<FadingScroll>
							{TypeChips.map((chip) => (
								<Chip
									key={chip.value || 'all'}
									label={chip.label}
									selected={selectedType === chip.value}
									onPress={() => onTypeChange(chip.value)}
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
		titleBlock: { gap: 2 },
		title: { ...Type.largeTitle, color: color.Text },
		controls: { gap: 12 },
		searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
		search: { flex: 1 },
		filter: {
			width: 48,
			height: 48,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: 14,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		filterActive: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		login: {
			width: 44,
			height: 44,
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: 22,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		}
	});
