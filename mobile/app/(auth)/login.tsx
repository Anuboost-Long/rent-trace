import GoogleButton from '@/components/app/google-button';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import BrandMark from '@/components/common/brand-mark';
import Container from '@/components/common/container';
import LabelInput from '@/components/input/label-input';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSignInForm from '@/hooks/useSignInForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

export default function LoginScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { redirect } = useLocalSearchParams<{ redirect?: string }>();
	const form = useSignInForm(redirect);

	return (
		<KeyboardAvoidingView
			style={themeStyle.flex}
			behavior={Platform.OS === 'ios' ? 'padding' : undefined}
		>
			<Container
				edges={['bottom']}
				footer={
					<View style={themeStyle.footer}>
						<Button label="Log in" pending={form.pending} onPress={form.submit} />
						<GoogleButton label="Log in with Google" redirect={redirect} />
						<View style={themeStyle.accountPrompt}>
							<Text style={themeStyle.accountText}>New to RentTrace?</Text>
							<Touchable
								accessibilityRole="link"
								hitSlop={8}
								onPress={() =>
									NavigationHelper.replace({
										pathname: ScreenRoutes.Auth.sign_up_screen,
										params: redirect ? { redirect } : undefined
									})
								}
								style={themeStyle.createAccount}
							>
								<Text style={themeStyle.createAccountLabel}>Create an account</Text>
							</Touchable>
						</View>
					</View>
				}
			>
				<View style={themeStyle.intro}>
					<BrandMark height={32} />
					<View style={themeStyle.heading}>
						<Text style={themeStyle.eyebrow}>RENTING, CLEARLY</Text>
						<Text accessibilityRole="header" style={themeStyle.title}>
							Welcome back.
						</Text>
						<Text style={themeStyle.subtitle}>
							Keep your tenancy records, agreements and requests together.
						</Text>
					</View>
				</View>
				<View style={themeStyle.form}>
					<Text style={themeStyle.formLabel}>Sign in to your account</Text>
					{form.banner ? <Banner title={form.banner.title} message={form.banner.message} /> : null}
					<View style={themeStyle.fields}>
						<LabelInput
							label="Email"
							value={form.email}
							onChangeText={form.setEmail}
							errorMessage={form.fieldErrors.email}
							keyboardType="email-address"
							autoComplete="email"
							textContentType="emailAddress"
							returnKeyType="next"
						/>
						<LabelInput
							label="Password"
							value={form.password}
							onChangeText={form.setPassword}
							errorMessage={form.fieldErrors.password}
							isPassword
							autoComplete="current-password"
							textContentType="password"
							returnKeyType="go"
							onSubmitEditing={form.submit}
						/>
					</View>
					<Touchable
						accessibilityRole="link"
						hitSlop={12}
						onPress={() =>
							NavigationHelper.push({ pathname: ScreenRoutes.Auth.forgot_password_screen })
						}
						style={themeStyle.link}
					>
						<Text style={themeStyle.linkLabel}>Forgot password?</Text>
					</Touchable>
				</View>
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		flex: { flex: 1 },
		intro: { gap: 28, paddingTop: 20 },
		heading: { gap: 10 },
		eyebrow: { ...Type.caption, color: color.Primary, fontWeight: '700', letterSpacing: 1.2 },
		title: {
			...Type.largeTitle,
			fontSize: 40,
			lineHeight: 46,
			letterSpacing: -1.2,
			color: color.Text
		},
		subtitle: { ...Type.body, color: color.TextSecondary },
		form: {
			gap: 18,
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border,
			paddingTop: 20
		},
		formLabel: { ...Type.callout, color: color.TextSecondary, fontWeight: '600' },
		fields: { gap: 18 },
		link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
		linkLabel: { ...Type.callout, fontWeight: '600', color: color.Primary },
		footer: { gap: 4 },
		accountPrompt: {
			minHeight: 44,
			flexDirection: 'row',
			flexWrap: 'wrap',
			alignItems: 'center',
			justifyContent: 'center'
		},
		accountText: { ...Type.callout, color: color.TextSecondary },
		createAccount: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 },
		createAccountLabel: { ...Type.callout, color: color.Primary, fontWeight: '600' }
	});
