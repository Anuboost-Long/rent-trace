import Header from '@/components/header/header';
import { ScreenName } from '@/constants/screen';
import { ScreenTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';

export default function AuthLayout() {
	const theme = useTheme();
	return (
		<Stack
			screenOptions={{
				header: (props) => (
					<Header title={props.options.title} closeAtRoot hasBack={Boolean(props.back)} />
				),
				...ScreenTransition,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen
				name={ScreenName.Auth.forgot_password_screen}
				options={{ title: 'Reset password' }}
			/>
		</Stack>
	);
}
