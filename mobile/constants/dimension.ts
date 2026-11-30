import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Dimension = {
	ScreenWidth: width,
	ScreenHeight: height,
	ContentMaxWidth: 560
};

export const Radius = {
	control: 14,
	card: 20,
	sheet: 28,
	pill: 999
};

export const Space = {
	xs: 4,
	sm: 8,
	md: 12,
	lg: 16,
	screen: 20,
	section: 28
};

export const MinTouch = 48;
export const ButtonHeight = 52;

/**
 * A button or chip with an icon pads the icon's side by half of the text's side, so the icon and the
 * label look centred together. `base` is the padding on the text side.
 */
export const paddedForIcon = (base: number, icon: boolean, iconAt: 'start' | 'end' = 'start') => ({
	paddingStart: icon && iconAt === 'start' ? base / 2 : base,
	paddingEnd: icon && iconAt === 'end' ? base / 2 : base
});

/** The floating tab bar: its height and the gap between it and the screen's bottom edge. */
export const TabBarHeight = 68;
export const TabBarGap = 8;
