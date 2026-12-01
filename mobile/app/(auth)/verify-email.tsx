import { isException } from '@/api/api-helper';
import { handleAuthVerifyEmail } from '@/api/services/auth/action';
import Button from '@/components/button/button';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import { ScreenRoutes } from '@/constants/screen';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { CheckCircleIcon, EnvelopeSimpleIcon, WarningCircleIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';

type Status = 'confirming' | 'verified' | 'invalid' | 'retry';

export default function VerifyEmailScreen() {
	const { token } = useLocalSearchParams<{ token?: string }>();
	const [status, setStatus] = useState<Status>(token ? 'confirming' : 'invalid');

	useEffect(() => {
		if (!token) return;
		void handleAuthVerifyEmail(token).then((failure) => {
			if (!failure) return setStatus('verified');
			setStatus(isException(failure) && failure.error.status === 400 ? 'invalid' : 'retry');
		});
	}, [token]);

	const logIn = () => NavigationHelper.replace({ pathname: ScreenRoutes.Auth.login_screen });

	return (
		<Container edges={['bottom']}>
			{
				{
					confirming: (
						<EmptyState
							icon={EnvelopeSimpleIcon}
							title="Confirming your email"
							message="One moment."
						/>
					),
					verified: (
						<EmptyState
							icon={CheckCircleIcon}
							title="Email verified"
							message="You can now log in to RentTrace."
							actionLabel="Log in"
							onAction={logIn}
						/>
					),
					invalid: (
						<EmptyState
							icon={WarningCircleIcon}
							title="This link has expired"
							message="It is invalid or was already used. Log in to get a new verification link."
							actionLabel="Go to log in"
							onAction={logIn}
						/>
					),
					retry: (
						<EmptyState
							icon={WarningCircleIcon}
							title="Couldn't confirm your email"
							message="Check your connection and open the link from your email again."
						/>
					)
				}[status]
			}
			{status === 'verified' || status === 'invalid' ? null : (
				<Button label="Back" variant="quiet" onPress={NavigationHelper.back} />
			)}
		</Container>
	);
}
