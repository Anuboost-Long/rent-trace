import { ViewStyle } from 'react-native';

export const fastStyle = {
	row: { flexDirection: 'row' } as ViewStyle,
	rowCenter: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'center'
	} as ViewStyle,
	colCenter: {
		alignItems: 'center',
		justifyContent: 'center'
	} as ViewStyle,
	rowBetween: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between'
	} as ViewStyle
};
