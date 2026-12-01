import { Exception, isException } from '@/api/api-helper';
import { ADMIN_ACCOUNT } from '@/api/services/auth/action';
import {
	GOOGLE_FAILED,
	googleIsSetUp,
	handleGoogleSignIn
} from '@/api/services/auth/google-action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type GoogleButtonProp = { label: string; redirect?: string };

const failureText = (outcome: Exception) => {
	if (outcome.error.code === ADMIN_ACCOUNT) {
		return 'Admins use the web app. Log in to the admin app in a browser instead.';
	}
	if (outcome.error.code === GOOGLE_FAILED) {
		return 'Google did not finish signing you in. Try again.';
	}
	return ErrorMessage(outcome).title;
};

export default function GoogleButton({ label, redirect }: Readonly<GoogleButtonProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const [pending, setPending] = useState(false);
	const [failure, setFailure] = useState('');

	if (!googleIsSetUp) {
		return <Text style={themeStyle.note}>Google sign-in isn’t set up on this server yet.</Text>;
	}

	const start = async () => {
		setFailure('');
		setPending(true);
		const outcome = await handleGoogleSignIn();
		setPending(false);
		if (isException(outcome)) {
			return setFailure(failureText(outcome));
		}
		if (outcome.status === 'cancelled') return;
		if (outcome.onboarding) {
			return NavigationHelper.replace({
				pathname: ScreenRoutes.Auth.onboarding_screen,
				params: redirect ? { redirect } : undefined
			});
		}
		NavigationHelper.afterSignIn(redirect);
	};

	return (
		<View style={themeStyle.stack}>
			{failure ? <Banner title={failure} /> : null}
			<Button
				label={pending ? 'Opening Google…' : label}
				variant="tonal"
				pending={pending}
				onPress={start}
			/>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		stack: { gap: 8 },
		note: { ...Type.footnote, color: color.TextSecondary, textAlign: 'center' }
	});
