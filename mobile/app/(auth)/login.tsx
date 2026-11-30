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
						<Button
							label="Create an account"
							variant="tonal"
							onPress={() =>
								NavigationHelper.replace({
									pathname: ScreenRoutes.Auth.sign_up_screen,
									params: redirect ? { redirect } : undefined
								})
							}
						/>
					</View>
				}
			>
				<BrandMark />
				<View style={themeStyle.heading}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Log in
					</Text>
					<Text style={themeStyle.subtitle}>
						Your tenancy records, agreements and requests in one place.
					</Text>
				</View>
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
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		flex: { flex: 1 },
		heading: { gap: 6 },
		title: { ...Type.largeTitle, color: color.Text },
		subtitle: { ...Type.body, color: color.TextSecondary },
		fields: { gap: 18 },
		link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
		linkLabel: { ...Type.callout, fontWeight: '600', color: color.Primary },
		footer: { gap: 8 }
	});
