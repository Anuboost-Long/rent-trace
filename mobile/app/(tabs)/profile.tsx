import { handleAuthSignOut } from '@/api/services/auth/action';
import { handleSetPersistStorage } from '@/api/services/persist/action';
import { PersistAtom, ThemeChoice } from '@/api/services/persist/jotai';
import Button from '@/components/button/button';
import Container from '@/components/common/container';
import ErrorBanner from '@/components/common/error-banner';
import SectionTitle from '@/components/common/section-title';
import TabHeader from '@/components/header/tab-header';
import LabelInput from '@/components/input/label-input';
import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useProfileForm from '@/hooks/useProfileForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useAtomValue } from 'jotai';
import { Alert as NativeAlert, Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

const THEMES: { value: ThemeChoice; label: string }[] = [
	{ value: 'system', label: 'System' },
	{ value: 'light', label: 'Light' },
	{ value: 'dark', label: 'Dark' }
];

const confirmSignOut = () =>
	NativeAlert.alert('Log out?', "You'll need to log in again on this phone.", [
		{ text: 'Cancel', style: 'cancel' },
		{ text: 'Log out', style: 'destructive', onPress: handleAuthSignOut }
	]);

export default function ProfileScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { profile, theme } = useAtomValue(PersistAtom);
	const form = useProfileForm(profile);
	const initials =
		`${profile?.first_name?.[0] ?? ''}${profile?.last_name?.[0] ?? ''}`.toUpperCase();

	return (
		<Container>
			<TabHeader title="Profile" />

			<View style={themeStyle.identity}>
				<View style={themeStyle.avatar}>
					<Text style={themeStyle.initials}>{initials}</Text>
				</View>
				<View style={themeStyle.identityText}>
					<Text
						style={themeStyle.name}
					>{`${profile?.first_name ?? ''} ${profile?.last_name ?? ''}`}</Text>
					<Text style={themeStyle.email}>{profile?.email}</Text>
				</View>
			</View>

			<View style={themeStyle.fields}>
				<SectionTitle title="Your details" />
				{form.errors.form ? <ErrorBanner title={form.errors.form} /> : null}
				<LabelInput
					label="First name"
					value={form.first}
					onChangeText={form.setFirst}
					errorMessage={form.errors.first_name}
					autoComplete="given-name"
					textContentType="givenName"
				/>
				<LabelInput
					label="Last name"
					value={form.last}
					onChangeText={form.setLast}
					errorMessage={form.errors.last_name}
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
				<View accessibilityRole="radiogroup" style={themeStyle.segment}>
					{THEMES.map((option) => {
						const active = option.value === theme;
						return (
							<Pressable
								key={option.value}
								accessibilityRole="radio"
								accessibilityState={{ selected: active }}
								onPress={() => handleSetPersistStorage({ theme: option.value })}
								style={[themeStyle.option, active && themeStyle.optionActive]}
							>
								<Text style={[themeStyle.optionText, active && themeStyle.optionTextActive]}>
									{option.label}
								</Text>
							</Pressable>
						);
					})}
				</View>
			</View>

			<Button label="Log out" variant="secondary" onPress={confirmSignOut} />
		</Container>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		identity: { flexDirection: 'row', alignItems: 'center', gap: ms(14) },
		avatar: {
			width: ms(56),
			height: ms(56),
			borderRadius: Radius.pill,
			backgroundColor: color.PrimarySoft,
			alignItems: 'center',
			justifyContent: 'center'
		},
		initials: { ...font.semibold, color: color.Primary, fontSize: ms(20) },
		identityText: { flex: 1, gap: ms(2) },
		name: { ...font.semibold, color: color.Text, fontSize: ms(18) },
		email: { ...font.regular, color: color.TextSecondary, fontSize: ms(14) },
		fields: { gap: ms(16) },
		segment: {
			flexDirection: 'row',
			backgroundColor: color.SurfaceMuted,
			borderRadius: Radius.control,
			padding: ms(4)
		},
		option: {
			flex: 1,
			minHeight: ms(44),
			alignItems: 'center',
			justifyContent: 'center',
			borderRadius: Radius.control - 4
		},
		optionActive: { backgroundColor: color.Surface, borderWidth: 1, borderColor: color.Border },
		optionText: { ...font.medium, color: color.TextSecondary, fontSize: ms(14) },
		optionTextActive: { color: color.Text }
	});
