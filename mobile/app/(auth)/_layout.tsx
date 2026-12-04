import Header from '@/components/header/header';
import { ScreenName } from '@/constants/screen';
import { PushTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';

export default function AuthLayout() {
	const theme = useTheme();
	return (
		<Stack
			screenOptions={{
				header: (props) => <Header title={props.options.title} hasBack={Boolean(props.back)} />,
				...PushTransition,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen name={ScreenName.Auth.login_screen} options={{ title: 'Log in' }} />
			<Stack.Screen
				name={ScreenName.Auth.onboarding_screen}
				options={{ title: 'Finish setting up', gestureEnabled: false }}
			/>
			<Stack.Screen
				name={ScreenName.Auth.forgot_password_screen}
				options={{ title: 'Reset password' }}
			/>
			<Stack.Screen
				name={ScreenName.Auth.verify_email_screen}
				options={{ title: 'Verify email' }}
			/>
			<Stack.Screen
				name={ScreenName.Auth.reset_password_screen}
				options={{ title: 'New password' }}
			/>
		</Stack>
	);
}
