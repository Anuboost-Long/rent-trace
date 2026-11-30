import { useContext } from 'react';
import { createContext } from 'react';

import { LightTheme } from './colors';
import { Theme } from './theme-types';

export const ThemeContext = createContext<Theme>(LightTheme);

export default function useTheme() {
	return useContext(ThemeContext);
}
