import { Theme } from './theme-types';

export const LightTheme: Theme = {
	isDark: false,
	colors: {
		Background: '#FFFFFF',
		Surface: '#FFFFFF',
		SurfaceMuted: '#F2F6FC',
		Border: 'rgba(24,65,116,0.13)',
		Text: '#102842',
		TextSecondary: '#52657A',
		TextTertiary: '#77889B',
		Primary: '#0759BF',
		OnPrimary: '#FFFFFF',
		PrimarySoft: '#EAF2FF',
		Success: '#166534',
		SuccessSoft: '#E4F3E8',
		Warning: '#8A4B08',
		WarningSoft: '#FDF1DC',
		Danger: '#B42318',
		DangerSoft: '#FDECEA',
		Backdrop: 'rgba(15,37,64,0.42)',
		Info: '#0759BF',
		InfoSoft: '#EAF2FF'
	}
};

export const DarkTheme: Theme = {
	isDark: true,
	colors: {
		Background: '#181A1F',
		Surface: '#22252C',
		SurfaceMuted: '#2B2F37',
		Border: 'rgba(255,255,255,0.12)',
		Text: '#F4F6F8',
		TextSecondary: '#C5CBD4',
		TextTertiary: '#98A1AD',
		Primary: '#8AB4F8',
		OnPrimary: '#10233F',
		PrimarySoft: '#20395E',
		Success: '#86D6A3',
		SuccessSoft: '#193522',
		Warning: '#F2C572',
		WarningSoft: '#392D14',
		Danger: '#F5A29B',
		DangerSoft: '#3D201E',
		Backdrop: 'rgba(0,0,0,0.6)',
		Info: '#8AB4F8',
		InfoSoft: '#20395E'
	}
};
