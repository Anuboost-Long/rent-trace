import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Dimension = {
	ScreenWidth: width,
	ScreenHeight: height
};

export const Radius = {
	control: 12,
	card: 16,
	pill: 999
};

export const Space = {
	screen: 20,
	gap: 12,
	section: 28
};

export const MinTouch = 48;
