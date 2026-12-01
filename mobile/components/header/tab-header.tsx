import { Dimension, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Buildings, ClipboardText, Key, UserCircle } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import NotificationBell from './notification-bell';

type TabHeaderProp = { name: string };

type HeaderContent = { section: string; icon: typeof Key };

const content: Record<string, HeaderContent> = {
	'Your tenancies': { section: 'HOME', icon: Key },
	'Your properties': { section: 'LANDLORD', icon: Buildings },
	Records: { section: 'RECORDS', icon: ClipboardText },
	Me: { section: 'ACCOUNT', icon: UserCircle }
};

export default function TabHeader({ name }: Readonly<TabHeaderProp>) {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const details = content[name] ?? { section: 'RENTTRACE', icon: Key };
	const Icon = details.icon;
	return (
		<View style={[themeStyle.container, { paddingTop: top + 8 }]}>
			<View style={themeStyle.inner}>
				<View style={themeStyle.mark}>
					<Icon size={21} color={theme.colors.Primary} weight="duotone" />
				</View>
				<View style={themeStyle.copy}>
					<Text style={themeStyle.section}>{details.section}</Text>
					<Text accessibilityRole="header" numberOfLines={1} style={themeStyle.title}>
						{name}
					</Text>
				</View>
				<NotificationBell />
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		container: { backgroundColor: color.Background, paddingBottom: 12 },
		inner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			minHeight: 48,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12
		},
		mark: {
			width: 36,
			height: 36,
			borderRadius: 12,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.PrimarySoft
		},
		copy: { flex: 1, minWidth: 0, gap: 1 },
		section: {
			...Type.caption,
			color: color.Primary,
			fontWeight: '700',
			letterSpacing: 1
		},
		title: { ...Type.title, color: color.Text }
	});
