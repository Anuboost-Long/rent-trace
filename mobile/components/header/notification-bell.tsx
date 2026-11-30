import { NotificationAtom } from '@/api/services/notification/jotai';
import Touchable from '@/components/button/touchable';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useAtomValue } from 'jotai';
import { Bell } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

/** Sits in the header of every tab screen; opens Notifications, or asks a guest to log in first. */
export default function NotificationBell() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { isAuthenticated } = useSession();
	const { unread } = useAtomValue(NotificationAtom);
	const count = isAuthenticated ? unread : 0;

	return (
		<Touchable
			accessibilityLabel={count > 0 ? `Notifications, ${count} unread` : 'Notifications'}
			feedback="scale"
			onPress={() =>
				NavigationHelper.authNavigate({ pathname: ScreenRoutes.Main.notifications_screen })
			}
			style={themeStyle.button}
		>
			<Bell size={24} color={theme.colors.Text} weight={count > 0 ? 'fill' : 'regular'} />
			{count > 0 ? (
				<View style={themeStyle.badge}>
					<Text style={themeStyle.badgeText}>{count > 99 ? '99+' : count}</Text>
				</View>
			) : null}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		button: {
			width: 44,
			height: 44,
			borderRadius: 22,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		badge: {
			position: 'absolute',
			top: -2,
			right: -2,
			minWidth: 20,
			height: 20,
			borderRadius: 10,
			paddingHorizontal: 5,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.Primary,
			borderWidth: 2,
			borderColor: color.Background
		},
		badgeText: { ...Type.caption, fontSize: 11, lineHeight: 14, color: color.OnPrimary }
	});
