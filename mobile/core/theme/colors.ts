import { Theme } from './theme-types';

export const LightTheme: Theme = {
	isDark: false,
	colors: {
		Background: '#F6F7F9',
		Surface: '#FFFFFF',
		SurfaceMuted: '#EEF0F4',
		Border: 'rgba(17,24,39,0.10)',
		Text: '#111827',
		TextSecondary: '#4B5563',
		TextTertiary: '#5F6877',
		Primary: '#2B4C8C',
		OnPrimary: '#FFFFFF',
		PrimarySoft: '#E6ECF8',
		Success: '#166534',
		SuccessSoft: '#E4F3E8',
		Warning: '#8A4B08',
		WarningSoft: '#FDF1DC',
		Danger: '#B42318',
		DangerSoft: '#FDECEA',
		Backdrop: 'rgba(0,0,0,0.4)'
	}
};

export const DarkTheme: Theme = {
	isDark: true,
	colors: {
		Background: '#0F1318',
		Surface: '#171C23',
		SurfaceMuted: '#202731',
		Border: 'rgba(255,255,255,0.10)',
		Text: '#F1F3F6',
		TextSecondary: '#B8BFCA',
		TextTertiary: '#929BAA',
		Primary: '#4A74C0',
		OnPrimary: '#FFFFFF',
		PrimarySoft: '#1E2B45',
		Success: '#7FD39A',
		SuccessSoft: '#16301F',
		Warning: '#F2BE6B',
		WarningSoft: '#33270F',
		Danger: '#F29B93',
		DangerSoft: '#3A1B18',
		Backdrop: 'rgba(0,0,0,0.6)'
	}
};
