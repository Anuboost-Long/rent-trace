import { TextStyle } from 'react-native';

type TypeStyle = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'>;

export const Type = {
	largeTitle: { fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.4 },
	title: { fontSize: 22, lineHeight: 28, fontWeight: '600' },
	headline: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
	body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
	bodyStrong: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
	callout: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
	footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
	caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' }
} satisfies Record<string, TypeStyle>;
