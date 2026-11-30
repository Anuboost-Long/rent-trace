import { handleAuthSignOut } from '@/api/services/auth/action';
import { handleSetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom, ThemeChoice } from '@/api/services/persist/jotai';
import LoginGate from '@/components/app/login-gate';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import SectionTitle from '@/components/common/section-title';
import SegmentedControl from '@/components/common/segmented-control';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useProfileForm from '@/hooks/useProfileForm';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useAtomValue } from 'jotai';
import { SignOut, User } from 'phosphor-react-native';
import { Alert as NativeAlert, Platform, StyleSheet, Text, View } from 'react-native';

const THEMES: { value: ThemeChoice; label: string }[] = [
	{ value: 'system', label: 'System' },
	{ value: 'light', label: 'Light' },
	{ value: 'dark', label: 'Dark' }
];

const confirmSignOut = () => {
	if (Platform.OS === 'web') return handleAuthSignOut();
	NativeAlert.alert('Log out?', "You'll need to log in again on this phone.", [
		{ text: 'Cancel', style: 'cancel' },
		{ text: 'Log out', style: 'destructive', onPress: handleAuthSignOut }
	]);
};

export default function ProfileScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { isAuthenticated, profile } = useSession();
	const { theme } = useAtomValue(PersistAtom);
	const form = useProfileForm(profile);
	const initials =
		`${profile?.first_name?.[0] ?? ''}${profile?.last_name?.[0] ?? ''}`.toUpperCase();

	if (!isAuthenticated) {
		return (
			<Container>
				<LoginGate
					title="Log in to your account"
					message="Manage your details and how the app looks once you log in."
					icon={User}
				/>
				<View>
					<SectionTitle title="Appearance" />
					<SegmentedControl
						label="Theme"
						options={THEMES}
						value={theme}
						onChange={(value) => handleSetPersistStorage({ theme: value })}
					/>
				</View>
			</Container>
		);
	}

	return (
		<Container>
			<View style={themeStyle.identity}>
				<View style={themeStyle.avatar}>
					<Text style={themeStyle.initials}>{initials}</Text>
				</View>
				<View style={themeStyle.identityText}>
					<Text
						style={themeStyle.name}
					>{`${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`}</Text>
					<Text style={themeStyle.email}>{profile?.email}</Text>
					<Text style={themeStyle.role}>
						{profile?.roles.includes('LANDLORD') ? 'Landlord' : 'Tenant'}
					</Text>
				</View>
			</View>

			<View style={themeStyle.fields}>
				<SectionTitle title="Your details" />
				{form.errors.form ? <Banner title={form.errors.form} /> : null}
				<LabelInput
					label="First name"
					value={form.first}
					onChangeText={form.setFirst}
					errorMessage={form.errors.first_name}
					autoCapitalize="words"
					autoComplete="given-name"
					textContentType="givenName"
				/>
				<LabelInput
					label="Last name"
					value={form.last}
					onChangeText={form.setLast}
					errorMessage={form.errors.last_name}
					autoCapitalize="words"
					autoComplete="family-name"
					textContentType="familyName"
				/>
				<LabelInput
					label="Phone"
					value={form.phone}
					onChangeText={form.setPhone}
					errorMessage={form.errors.phone_number}
					keyboardType="phone-pad"
					autoComplete="tel"
					textContentType="telephoneNumber"
				/>
				<Button
					label={form.saved ? 'Saved' : 'Save changes'}
					pending={form.pending}
					disable={!form.changed}
					onPress={form.save}
				/>
			</View>

			<View>
				<SectionTitle title="Appearance" />
				<SegmentedControl
					label="Theme"
					options={THEMES}
					value={theme}
					onChange={(value) => handleSetPersistStorage({ theme: value })}
				/>
			</View>

			<Button label="Log out" variant="danger" icon={SignOut} onPress={confirmSignOut} />
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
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
		role: { ...Type.footnote, color: color.Primary, fontWeight: '600' },
		fields: { gap: 16 }
	});
