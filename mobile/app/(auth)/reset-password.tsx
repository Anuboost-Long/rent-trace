import { isException } from '@/api/api-helper';
import { handleAuthResetPassword } from '@/api/services/auth/action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import LabelInput from '@/components/input/label-input';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { CheckCircleIcon, WarningCircleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

export default function ResetPasswordScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { token } = useLocalSearchParams<{ token?: string }>();
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [fieldError, setFieldError] = useState('');
	const [linkUnusable, setLinkUnusable] = useState(!token);
	const [done, setDone] = useState(false);
	const [pending, setPending] = useState(false);

	const logIn = () => NavigationHelper.replace({ pathname: ScreenRoutes.Auth.login_screen });
	const askAgain = () =>
		NavigationHelper.replace({ pathname: ScreenRoutes.Auth.forgot_password_screen });

	const submit = async () => {
		if (password.length < 12) return setFieldError('Use at least 12 characters.');
		setError('');
		setFieldError('');
		setPending(true);
		const failure = await handleAuthResetPassword(token ?? '', password);
		setPending(false);
		if (!failure) return setDone(true);
		if (!isException(failure)) return;
		const fields = FieldErrors(failure);
		if (fields.token) return setLinkUnusable(true);
		setFieldError(fields.new_password ?? '');
		setError(fields.new_password ? '' : ErrorMessage(failure).title);
	};

	if (done) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={CheckCircleIcon}
					title="Password changed"
					message="Log in with your new password. Other devices were signed out."
					actionLabel="Log in"
					onAction={logIn}
				/>
			</Container>
		);
	}

	if (linkUnusable) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={WarningCircleIcon}
					title="This link has expired"
					message="Reset links work once, for 1 hour. Ask for a new one."
					actionLabel="Send a new link"
					onAction={askAgain}
				/>
			</Container>
		);
	}

	return (
		<KeyboardAvoidingView
			style={themeStyle.flex}
			behavior={Platform.OS === 'ios' ? 'padding' : undefined}
		>
			<Container
				edges={['bottom']}
				footer={<Button label="Change password" pending={pending} onPress={submit} />}
			>
				<View style={themeStyle.heading}>
					<Text accessibilityRole="header" style={themeStyle.title}>
						Choose a new password
					</Text>
					<Text style={themeStyle.body}>Use at least 12 characters.</Text>
				</View>
				{error ? <Banner title={error} /> : null}
				<LabelInput
					label="New password"
					value={password}
					onChangeText={(value) => {
						setPassword(value);
						setFieldError('');
					}}
					errorMessage={fieldError}
					isPassword
					autoComplete="new-password"
					textContentType="newPassword"
					returnKeyType="go"
					onSubmitEditing={submit}
				/>
			</Container>
		</KeyboardAvoidingView>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		flex: { flex: 1 },
		heading: { gap: 8 },
		title: { ...Type.largeTitle, color: color.Text },
		body: { ...Type.body, color: color.TextSecondary }
	});
