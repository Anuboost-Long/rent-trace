import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useForgotPasswordForm from '@/hooks/useForgotPasswordForm';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

export default function ForgotPasswordScreen() {
	const { themeStyle } = useThemeStyle(styles);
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
			<Container edges={['bottom']} footer={footer}>
				{form.sentTo ? (
					<View style={themeStyle.heading}>
						<Text accessibilityRole="header" style={themeStyle.title}>
							Check your email
						</Text>
						<Text
							style={themeStyle.body}
						>{`If an account uses ${form.sentTo}, we've sent it a link to set a new password.`}</Text>
						<Text style={themeStyle.body}>
							The link works for 1 hour. Check your spam folder if it isn&apos;t there in a few
							minutes.
						</Text>
						<Touchable accessibilityRole="link" onPress={form.editEmail} style={themeStyle.link}>
							<Text style={themeStyle.linkLabel}>Use a different email</Text>
						</Touchable>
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
						{form.failure ? <Banner title={form.failure} /> : null}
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

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		flex: { flex: 1 },
		heading: { gap: 10 },
		title: { ...Type.largeTitle, color: color.Text },
		body: { ...Type.body, color: color.TextSecondary },
		link: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
		linkLabel: { ...Type.callout, fontWeight: '600', color: color.Primary }
	});
