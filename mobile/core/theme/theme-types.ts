export type ThemeColors = {
	Background: string;
	Surface: string;
	SurfaceMuted: string;
	Border: string;
	Text: string;
	TextSecondary: string;
	TextTertiary: string;
	Primary: string;
	OnPrimary: string;
	PrimarySoft: string;
	Success: string;
	SuccessSoft: string;
	Warning: string;
	WarningSoft: string;
	Danger: string;
	DangerSoft: string;
	Backdrop: string;
	Info: string;
	InfoSoft: string;
};

export type Theme = {
	isDark: boolean;
	colors: ThemeColors;
};
