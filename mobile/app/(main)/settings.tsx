import { NotificationAtom } from '@/api/services/notification/jotai';
import { handleSetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom, ThemeChoice } from '@/api/services/persist/jotai';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import SegmentedControl from '@/components/common/segmented-control';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useAtomValue } from 'jotai';
import { BellIcon, DeviceMobileIcon, Icon, MoonStarsIcon, SunIcon } from 'phosphor-react-native';
import { StyleSheet, Switch, Text, View } from 'react-native';

const THEMES: { value: ThemeChoice; label: string; icon: Icon }[] = [
	{ value: 'system', label: 'System', icon: DeviceMobileIcon },
	{ value: 'light', label: 'Light', icon: SunIcon },
	{ value: 'dark', label: 'Dark', icon: MoonStarsIcon }
];

export default function SettingsScreen() {
	const { themeStyle, theme: appTheme } = useThemeStyle(styles);
	const { isAuthenticated } = useSession();
	const { theme, notifications_enabled } = useAtomValue(PersistAtom);
	const { unread } = useAtomValue(NotificationAtom);

	return (
		<Container edges={['bottom']}>
			<View style={themeStyle.appearance}>
				<SectionTitle title="Appearance" />
				<View style={themeStyle.appearanceHeading}>
					<Text style={themeStyle.appearanceTitle}>Theme</Text>
					<Text style={themeStyle.appearanceValue}>
						{theme === 'system' ? 'System default' : theme}
					</Text>
				</View>
				<SegmentedControl
					label="Theme"
					options={THEMES}
					value={theme}
					onChange={(value) => handleSetPersistStorage({ theme: value })}
				/>
			</View>

			<ListGroup title="Notifications">
				<ListRow
					icon={BellIcon}
					title="Notifications"
					subtitle={notifications_enabled ? 'Messages and updates' : 'Turned off on this device'}
					value={
						notifications_enabled && isAuthenticated && unread > 0 ? `${unread} unread` : undefined
					}
					trailing={
						<Switch
							accessibilityLabel="Enable notifications"
							value={notifications_enabled}
							onValueChange={(value) => handleSetPersistStorage({ notifications_enabled: value })}
							trackColor={{ false: appTheme.colors.SurfaceMuted, true: appTheme.colors.Primary }}
							thumbColor={appTheme.colors.Surface}
						/>
					}
				/>
			</ListGroup>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		appearance: { gap: 10 },
		appearanceHeading: {
			flexDirection: 'row',
			alignItems: 'baseline',
			justifyContent: 'space-between'
		},
		appearanceTitle: { ...Type.bodyStrong, color: color.Text },
		appearanceValue: { ...Type.footnote, color: color.TextSecondary, textTransform: 'capitalize' }
	});
