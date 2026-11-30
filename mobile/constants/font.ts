import { TextStyle } from 'react-native';

export type Font = {
	regular: TextStyle;
	medium: TextStyle;
	semibold: TextStyle;
	bold: TextStyle;
};

export const SystemFont: Font = {
	regular: { fontWeight: '400' },
	medium: { fontWeight: '500' },
	semibold: { fontWeight: '600' },
	bold: { fontWeight: '700' }
};
