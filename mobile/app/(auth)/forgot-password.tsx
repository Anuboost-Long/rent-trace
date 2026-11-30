import Button from '@/components/button/button';
import Container from '@/components/common/container';
import ErrorBanner from '@/components/common/error-banner';
import LabelInput from '@/components/input/label-input';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useForgotPasswordForm from '@/hooks/useForgotPasswordForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { CaretLeft } from 'phosphor-react-native';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export default function ForgotPasswordScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const form = useForgotPasswordForm();

	const footer = form.sentTo ? (
		<Button label="Back to log in" onPress={NavigationHelper.back} />
	) : (
		<Button label="Send reset link" pending={form.pending} onPress={form.submit} />
	);

	return (
		<KeyboardAvoidingView
			style={themeStyle.flex}
			behavior={Platform.OS === 'ios' ? 'padding' : undefined}
		>
			<Container footer={footer} edges={['top', 'bottom']}>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel="Back"
					hitSlop={12}
					onPress={NavigationHelper.back}
					style={themeStyle.back}
				>
					<CaretLeft size={ms(22)} color={theme.colors.Text} />
				</Pressable>
				{form.sentTo ? (
					<View style={themeStyle.heading}>
						<Text accessibilityRole="header" style={themeStyle.title}>
							Check your email
						</Text>
						<Text style={themeStyle.body}>
							{`If an account uses ${form.sentTo}, we've sent it a link to set a new password.`}
						</Text>
						<Text style={themeStyle.body}>
							The link works for 1 hour. Check your spam folder if it isn&apos;t there in a few
							minutes.
						</Text>
						<Pressable accessibilityRole="link" hitSlop={12} onPress={form.editEmail}>
							<Text style={themeStyle.link}>Use a different email</Text>
						</Pressable>
					</View>
				) : (
					<>
						<View style={themeStyle.heading}>
							<Text accessibilityRole="header" style={themeStyle.title}>
								Forgot your password?
							</Text>
							<Text style={themeStyle.body}>
								Enter the email you use for RentTrace. We&apos;ll send you a link to set a new
								password.
							</Text>
						</View>
						{form.failure ? <ErrorBanner title={form.failure} /> : null}
						<LabelInput
							label="Email"
							value={form.email}
							onChangeText={form.setEmail}
							errorMessage={form.fieldError}
							keyboardType="email-address"
							autoComplete="email"
							textContentType="emailAddress"
							returnKeyType="send"
							onSubmitEditing={form.submit}
							autoFocus
						/>
					</>
				)}
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		flex: { flex: 1 },
		back: { width: ms(44), height: ms(44), justifyContent: 'center', marginLeft: -ms(8) },
		heading: { gap: ms(10) },
		title: { ...font.bold, color: color.Text, fontSize: ms(28), lineHeight: ms(34) },
		body: { ...font.regular, color: color.TextSecondary, fontSize: ms(15), lineHeight: ms(22) },
		link: { ...font.semibold, color: color.Primary, fontSize: ms(15), marginTop: ms(6) }
	});
