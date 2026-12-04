import GoogleButton from '@/components/app/google-button';
import RoleCard from '@/components/app/role-card';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import LabelInput from '@/components/input/label-input';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSignUpForm from '@/hooks/useSignUpForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { Buildings, EnvelopeSimple, House } from 'phosphor-react-native';
import { KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, View } from 'react-native';

export default function SignUpScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { redirect, invited } = useLocalSearchParams<{ redirect?: string; invited?: string }>();
	const form = useSignUpForm(invited === '1');
	const goToLogin = () =>
		NavigationHelper.replace({
			pathname: ScreenRoutes.Auth.login_screen,
			params: redirect ? { redirect } : undefined
		});

	const body = {
		role: (
			<>
				<View style={themeStyle.heading}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						How will you use RentTrace?
					</Text>
					<Text style={themeStyle.subtitle}>
						We use this to show the right tools. It is recorded on your account.
					</Text>
				</View>
				<View accessibilityRole="radiogroup" style={themeStyle.stack}>
					<RoleCard
						title="Tenant"
						description="I'm renting a home"
						icon={House}
						selected={form.role === 'TENANT'}
						onPress={() => form.setRole('TENANT')}
					/>
					<RoleCard
						title="Landlord"
						description="I own or manage a rental property"
						icon={Buildings}
						selected={form.role === 'LANDLORD'}
						onPress={() => form.setRole('LANDLORD')}
					/>
				</View>
			</>
		),
		details: (
			<>
				<View style={themeStyle.heading}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Create your account
					</Text>
					<Text style={themeStyle.subtitle}>
						{form.role === 'TENANT'
							? 'Keep your rental records, papers and repairs in one place.'
							: 'Manage your properties, tenants and repairs in one place.'}
					</Text>
				</View>
				<View style={themeStyle.roleLine}>
					<Text
						style={themeStyle.roleText}
					>{`Signing up as a ${form.role === 'TENANT' ? 'tenant' : 'landlord'}`}</Text>
					{invited === '1' ? null : (
						<Touchable accessibilityRole="link" onPress={form.goToRole} style={themeStyle.link}>
							<Text style={themeStyle.linkLabel}>Change</Text>
						</Touchable>
					)}
				</View>
				{form.failure && !Object.values(form.errors).some(Boolean) ? (
					<Banner title={form.failure} />
				) : null}
				<View style={themeStyle.stack}>
					<LabelInput
						label="First name"
						value={form.first}
						onChangeText={form.setFirst}
						errorMessage={form.errors.first_name}
						autoCapitalize="words"
						autoComplete="given-name"
						textContentType="givenName"
						returnKeyType="next"
					/>
					<LabelInput
						label="Last name"
						value={form.last}
						onChangeText={form.setLast}
						errorMessage={form.errors.last_name}
						autoCapitalize="words"
						autoComplete="family-name"
						textContentType="familyName"
						returnKeyType="next"
					/>
					<LabelInput
						label="Email"
						value={form.email}
						onChangeText={form.setEmail}
						errorMessage={form.errors.email}
						keyboardType="email-address"
						autoComplete="email"
						textContentType="emailAddress"
						returnKeyType="next"
					/>
					<LabelInput
						label="Password"
						value={form.password}
						onChangeText={form.setPassword}
						errorMessage={form.errors.password}
						helperText="At least 12 characters, not a common password."
						isPassword
						autoComplete="new-password"
						textContentType="newPassword"
						returnKeyType="go"
						onSubmitEditing={form.submit}
					/>
				</View>
			</>
		),
		verify: (
			<>
				<View style={themeStyle.heading}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Verify your email
					</Text>
					<Text
						style={themeStyle.subtitle}
					>{`We sent a verification link to ${form.email.trim()}.`}</Text>
					<Text style={themeStyle.subtitle}>
						Your account can be used once the email is verified. The link works for 24 hours.
					</Text>
				</View>
				{form.failure ? <Banner title={form.failure} /> : null}
			</>
		)
	}[form.step];

	const footer = {
		role: (
			<>
				<Button label="Continue" onPress={form.goToDetails} />
				<GoogleButton label="Sign up with Google" redirect={redirect} />
				<Touchable accessibilityRole="link" onPress={goToLogin} style={themeStyle.link}>
					<Text style={themeStyle.linkLabel}>Already have an account? Log in</Text>
				</Touchable>
			</>
		),
		details: <Button label="Create account" pending={form.pending} onPress={form.submit} />,
		verify: (
			<>
				<Button
					label="Open email app"
					icon={EnvelopeSimple}
					onPress={() => Linking.openURL('mailto:')}
				/>
				<Button
					label={form.wait > 0 ? `Send again in ${form.wait}s` : 'Send the link again'}
					variant="tonal"
					disable={form.wait > 0}
					onPress={form.resend}
				/>
				<Touchable accessibilityRole="link" onPress={goToLogin} style={themeStyle.link}>
					<Text style={themeStyle.linkLabel}>Back to log in</Text>
				</Touchable>
			</>
		)
	}[form.step];

	return (
		<KeyboardAvoidingView
			style={themeStyle.flex}
			behavior={Platform.OS === 'ios' ? 'padding' : undefined}
		>
			<Container edges={['bottom']} footer={<View style={themeStyle.footer}>{footer}</View>}>
				{body}
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		flex: { flex: 1 },
		heading: { gap: 8 },
		title: { ...Type.largeTitle, color: color.Text },
		subtitle: { ...Type.body, color: color.TextSecondary },
		stack: { gap: 16 },
		footer: { gap: 8 },
		roleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
		roleText: { ...Type.callout, color: color.TextSecondary },
		link: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
		linkLabel: { ...Type.callout, fontWeight: '600', color: color.Primary }
	});
