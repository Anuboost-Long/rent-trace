import React from 'react';

import { ThemeContext } from './theme-context';
import { Theme } from './theme-types';

export default function ThemeProvider({
	value,
	children
}: Readonly<{ value: Theme; children: React.ReactNode }>) {
	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
