import { TextStyle } from 'react-native';

import { AppFont } from './font';

type TypeStyle = Pick<TextStyle, 'fontSize' | 'lineHeight' | 'fontWeight' | 'letterSpacing'>;

export const Type = {
	largeTitle: { ...AppFont.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.4 },
	title: { ...AppFont.semibold, fontSize: 22, lineHeight: 28 },
	headline: { ...AppFont.semibold, fontSize: 17, lineHeight: 24 },
	body: { ...AppFont.regular, fontSize: 16, lineHeight: 24 },
	bodyStrong: { ...AppFont.semibold, fontSize: 16, lineHeight: 24 },
	callout: { ...AppFont.regular, fontSize: 15, lineHeight: 22 },
	footnote: { ...AppFont.regular, fontSize: 13, lineHeight: 18 },
	caption: { ...AppFont.medium, fontSize: 12, lineHeight: 16 }
} satisfies Record<string, TypeStyle>;
