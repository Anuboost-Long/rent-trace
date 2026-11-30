import { Theme } from './theme-types';

export const LightTheme: Theme = {
	isDark: false,
	colors: {
		Background: '#F3F7FC',
		Surface: '#FFFFFF',
		SurfaceMuted: '#E8EEF7',
		Border: 'rgba(16,39,73,0.12)',
		Text: '#102749',
		TextSecondary: '#44566F',
		TextTertiary: '#566883',
		Primary: '#0B4298',
		OnPrimary: '#FFFFFF',
		PrimarySoft: '#E1EBFA',
		Success: '#166534',
		SuccessSoft: '#E4F3E8',
		Warning: '#8A4B08',
		WarningSoft: '#FDF1DC',
		Danger: '#B42318',
		DangerSoft: '#FDECEA',
		Backdrop: 'rgba(16,39,73,0.45)',
		Info: '#0B4298',
		InfoSoft: '#E1EBFA'
	}
};

export const DarkTheme: Theme = {
	isDark: true,
	colors: {
		Background: '#102039',
		Surface: '#172B4C',
		SurfaceMuted: '#1F3659',
		Border: 'rgba(255,255,255,0.12)',
		Text: '#EAF1FB',
		TextSecondary: '#B7C6DC',
		TextTertiary: '#93A5C0',
		Primary: '#80B4FF',
		OnPrimary: '#102749',
		PrimarySoft: '#1F3A66',
		Success: '#7FD39A',
		SuccessSoft: '#16301F',
		Warning: '#F2BE6B',
		WarningSoft: '#33270F',
		Danger: '#F29B93',
		DangerSoft: '#3A1B18',
		Backdrop: 'rgba(0,0,0,0.6)',
		Info: '#80B4FF',
		InfoSoft: '#1F3A66'
	}
};
