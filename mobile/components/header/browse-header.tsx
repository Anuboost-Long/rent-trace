import Touchable from '@/components/button/touchable';
import { Dimension, Radius, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { SignIn } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** The Browse (home) header: a greeting for signed-in people, a Log in button for guests. */
export default function BrowseHeader() {
	const { top } = useSafeAreaInsets();
	const { themeStyle, theme } = useThemeStyle(styles);
	const { isAuthenticated, profile } = useSession();

	return (
		<View style={[themeStyle.container, { paddingTop: top + 12 }]}>
			<View style={themeStyle.inner}>
				<View style={themeStyle.text}>
					{profile ? <Text style={themeStyle.eyebrow}>{`Hi ${profile.first_name}`}</Text> : null}
					<Text accessibilityRole="header" style={themeStyle.title}>
						Find a rental
					</Text>
				</View>
				{isAuthenticated ? null : (
					<Touchable
						accessibilityLabel="Log in"
						onPress={() => NavigationHelper.login()}
						style={themeStyle.login}
					>
						<SignIn size={20} color={theme.colors.Primary} />
						<Text style={themeStyle.loginLabel}>Log in</Text>
					</Touchable>
				)}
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
			flexDirection: 'row',
			alignItems: 'flex-end',
			justifyContent: 'space-between',
			gap: 12
		},
		text: { flex: 1, gap: 2 },
		eyebrow: { ...Type.callout, color: color.TextSecondary },
		title: { ...Type.largeTitle, color: color.Text },
		login: {
			minHeight: 44,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingStart: 10,
			paddingEnd: 16,
			borderRadius: Radius.pill,
			backgroundColor: color.PrimarySoft
		},
		loginLabel: { ...Type.callout, fontWeight: '600', color: color.Primary }
	});
