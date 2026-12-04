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
	/** Floats a round back button over the screen's content, for screens that start with a photo. */
	overlay?: boolean;
};

/** The header every stack navigator renders. Screens only set `options.title` (and `headerTransparent`). */
export default function Header({
	title,
	closeAtRoot = false,
	hasBack = true,
	overlay = false
}: Readonly<HeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const Glyph = closeAtRoot && !hasBack ? X : CaretLeft;
	const label = closeAtRoot && !hasBack ? 'Close' : 'Back';

	if (overlay) {
		return (
			<View pointerEvents="box-none" style={[themeStyle.overlay, { paddingTop: top + 8 }]}>
				<View pointerEvents="box-none" style={themeStyle.overlayInner}>
					<Touchable
						accessibilityLabel={label}
						feedback="scale"
						onPress={NavigationHelper.back}
						style={themeStyle.round}
					>
						<Glyph size={22} color={theme.colors.Text} />
					</Touchable>
				</View>
			</View>
		);
	}

	return (
		<View style={[themeStyle.container, { paddingTop: top }]}>
			<View style={themeStyle.row}>
				<Touchable
					accessibilityLabel={label}
					onPress={NavigationHelper.back}
					style={themeStyle.backAction}
				>
					<View style={themeStyle.button}>
						<Glyph size={18} color={theme.colors.Text} weight="bold" />
					</View>
					<Text accessibilityRole="header" numberOfLines={1} style={themeStyle.title}>
						{title}
					</Text>
				</Touchable>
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
			paddingHorizontal: 14
		},
		backAction: { minHeight: 44, flexDirection: 'row', alignItems: 'center', flexShrink: 1 },
		button: {
			width: 36,
			height: 36,
			borderRadius: 12,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.SurfaceMuted,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		title: { ...Type.headline, color: color.Text, flexShrink: 1, marginLeft: 12 },
		overlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
		overlayInner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: 16,
			alignItems: 'flex-start'
		},
		round: {
			width: 44,
			height: 44,
			borderRadius: 22,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: `${color.Surface}EB`,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		}
	});
