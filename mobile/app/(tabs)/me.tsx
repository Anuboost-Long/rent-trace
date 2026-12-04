import { handleAuthSignOut } from '@/api/services/auth/action';
import Button from '@/components/button/button';
import Avatar from '@/components/common/avatar';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import {
	ChartBarIcon,
	ChatCircleDotsIcon,
	GearSixIcon,
	InfoIcon,
	KeyIcon,
	SignOutIcon,
	UserCircleIcon,
	UserIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

const confirmSignOut = () =>
	Confirm.show({
		title: 'Log out?',
		message: "You'll need to log in again on this phone.",
		confirmLabel: 'Log out',
		tone: 'danger',
		icon: 'signOut',
		onConfirm: handleAuthSignOut
	});

const open = (pathname: string) => () => NavigationHelper.navigate({ pathname });

export default function MeScreen() {
	const { themeStyle, theme: appTheme } = useThemeStyle(styles);
	const { isAuthenticated, isLandlord, profile } = useSession();
	const fullName = `${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`.trim();

	return (
		<Container underTabBar>
			{isAuthenticated ? (
				<View style={themeStyle.identity}>
					<Avatar profile={profile} />
					<View style={themeStyle.identityText}>
						<Text style={themeStyle.name}>{fullName}</Text>
						<Text style={themeStyle.email}>{profile?.email}</Text>
						<Text style={themeStyle.role}>
							{profile?.roles.includes('LANDLORD') ? 'Landlord' : 'Tenant'}
						</Text>
					</View>
				</View>
			) : (
				<View style={themeStyle.guest}>
					<View style={themeStyle.avatar}>
						<UserIcon size={30} color={appTheme.colors.Primary} />
					</View>
					<View style={themeStyle.identityText}>
						<Text style={themeStyle.name}>You are browsing as a guest</Text>
						<Text style={themeStyle.email}>Log in to follow your tenancy and get in touch.</Text>
					</View>
				</View>
			)}

			{isAuthenticated ? null : (
				<Button label="Log in or create an account" onPress={() => NavigationHelper.login()} />
			)}

			{isLandlord ? (
				<ListGroup title="Your rentals">
					<ListRow
						icon={KeyIcon}
						title="Tenancies"
						subtitle="Invitations, terms and starting a tenancy"
						onPress={open(ScreenRoutes.Main.tenancies_screen)}
					/>
					<ListRow
						icon={ChartBarIcon}
						title="Portfolio report"
						subtitle="Rent, occupancy and repairs"
						onPress={open(ScreenRoutes.Main.portfolio_screen)}
					/>
					<ListRow
						icon={ChatCircleDotsIcon}
						title="Contact requests"
						subtitle="People asking about your rentals"
						onPress={open(ScreenRoutes.Main.landlord_requests_screen)}
					/>
					<ListRow
						icon={WrenchIcon}
						title="Tradespeople"
						subtitle="Contacts you use for repairs"
						onPress={open(ScreenRoutes.Main.providers_screen)}
					/>
				</ListGroup>
			) : null}

			<ListGroup>
				{isAuthenticated ? (
					<>
						<ListRow
							icon={UserCircleIcon}
							title="Your details"
							subtitle="Name and phone"
							onPress={open(ScreenRoutes.Main.edit_profile_screen)}
						/>
						<ListRow
							icon={KeyIcon}
							title="Change password"
							subtitle="Keep your account secure"
							onPress={open(ScreenRoutes.Main.change_password_screen)}
						/>
					</>
				) : null}
				<ListRow
					icon={GearSixIcon}
					title="Settings"
					subtitle="Appearance and notifications"
					onPress={open(ScreenRoutes.Main.settings_screen)}
				/>
				<ListRow
					icon={InfoIcon}
					title="About"
					subtitle="Terms, privacy and version"
					onPress={open(ScreenRoutes.Main.about_screen)}
				/>
			</ListGroup>

			{isAuthenticated ? (
				<View style={themeStyle.logOut}>
					<Button label="Log out" variant="danger" icon={SignOutIcon} onPress={confirmSignOut} />
					<Text style={themeStyle.signedInAs}>{`Signed in as ${profile?.email ?? ''}`}</Text>
				</View>
			) : null}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
		guest: { flexDirection: 'row', alignItems: 'center', gap: 16 },
		avatar: {
			width: 64,
			height: 64,
			borderRadius: 32,
			backgroundColor: color.PrimarySoft,
			alignItems: 'center',
			justifyContent: 'center'
		},
		initials: { ...Type.title, color: color.Primary },
		identityText: { flex: 1, gap: 2 },
		name: { ...Type.headline, color: color.Text },
		email: { ...Type.callout, color: color.TextSecondary },
		role: { ...Type.footnote, color: color.Primary },
		logOut: { gap: 10, marginTop: 8 },
		signedInAs: {
			...Type.footnote,
			color: color.TextTertiary,
			textAlign: 'center'
		}
	});
