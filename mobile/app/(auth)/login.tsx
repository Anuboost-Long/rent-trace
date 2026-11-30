import Button from '@/components/button/button';
import BrandMark from '@/components/common/brand-mark';
import Container from '@/components/common/container';
import ErrorBanner from '@/components/common/error-banner';
import LabelInput from '@/components/input/label-input';
import { Font } from '@/constants/font';
import { ScreenRoutes } from '@/constants/screen';
import { ThemeColors } from '@/core/theme/theme-types';
import useSignInForm from '@/hooks/useSignInForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export default function LoginScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const form = useSignInForm();

	return (
		<KeyboardAvoidingView
			style={themeStyle.flex}
			behavior={Platform.OS === 'ios' ? 'padding' : undefined}
		>
			<Container
				footer={<Button label="Log in" pending={form.pending} onPress={form.submit} />}
				edges={['top', 'bottom']}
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
				{form.banner ? (
					<ErrorBanner title={form.banner.title} message={form.banner.message} />
				) : null}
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
				<Pressable
					accessibilityRole="link"
					hitSlop={12}
					onPress={() =>
						NavigationHelper.push({ pathname: ScreenRoutes.Auth.forgot_password_screen })
					}
				>
					<Text style={themeStyle.link}>Forgot password?</Text>
				</Pressable>
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		flex: { flex: 1 },
		heading: { gap: ms(6) },
		title: { ...font.bold, color: color.Text, fontSize: ms(30), lineHeight: ms(36) },
		subtitle: { ...font.regular, color: color.TextSecondary, fontSize: ms(15), lineHeight: ms(22) },
		fields: { gap: ms(18) },
		link: { ...font.semibold, color: color.Primary, fontSize: ms(15) }
	});
