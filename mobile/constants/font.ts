import { GoogleSans_400Regular } from '@expo-google-fonts/google-sans/400Regular';
import { GoogleSans_500Medium } from '@expo-google-fonts/google-sans/500Medium';
import { GoogleSans_600SemiBold } from '@expo-google-fonts/google-sans/600SemiBold';
import { GoogleSans_700Bold } from '@expo-google-fonts/google-sans/700Bold';
import { TextStyle } from 'react-native';

export type Font = {
	regular: TextStyle;
	medium: TextStyle;
	semibold: TextStyle;
	bold: TextStyle;
};

export const GoogleSans = {
	GoogleSans_400Regular,
	GoogleSans_500Medium,
	GoogleSans_600SemiBold,
	GoogleSans_700Bold
};

export const AppFont: Font = {
	regular: { fontFamily: 'GoogleSans_400Regular' },
	medium: { fontFamily: 'GoogleSans_500Medium' },
	semibold: { fontFamily: 'GoogleSans_600SemiBold' },
	bold: { fontFamily: 'GoogleSans_700Bold' }
};
