import { Invitation } from '@/@types/tenancy/type';
import { isException } from '@/api/api-helper';
import {
	handleAnswerInvitationByToken,
	handlePreviewInvitation
} from '@/api/services/tenancy/action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import IconTile from '@/components/common/icon-tile';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { PendingInvitation } from '@/utils/pending-invitation';
import { TimeHelper } from '@/utils/time-helper';
import { useLocalSearchParams } from 'expo-router';
import {
	CheckCircleIcon,
	EnvelopeOpenIcon,
	HandWavingIcon,
	WarningCircleIcon
} from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Outcome = 'joined' | 'waiting' | 'declined';

export default function AcceptInvitationScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { token } = useLocalSearchParams<{ token?: string }>();
	const { isAuthenticated, isTenant } = useSession();
	const [preview, setPreview] = useState<Invitation | null>(null);
	const [problem, setProblem] = useState('');
	const [error, setError] = useState('');
	const [outcome, setOutcome] = useState<Outcome | null>(null);
	const loading = isAuthenticated && isTenant && !preview && !problem;

	useEffect(() => {
		if (!token) return;
		if (!isAuthenticated) {
			void PendingInvitation.save(token);
			return;
		}
		if (!isTenant) return;
		void handlePreviewInvitation(token).then((result) => {
			if (isException(result)) setProblem(ErrorMessage(result).title);
			else setPreview(result);
		});
	}, [token, isAuthenticated, isTenant]);

	const returnHere = `${ScreenRoutes.Main.invitation_accept_screen}?token=${token}`;
	const answer = async (choice: 'accept' | 'decline') => {
		setError('');
		const result = await handleAnswerInvitationByToken(token ?? '', choice);
		if (isException(result)) return setError(ErrorMessage(result).title);
		await PendingInvitation.clear();
		setOutcome(choice === 'decline' ? 'declined' : result.joined ? 'joined' : 'waiting');
	};
	const confirmDecline = () =>
		Confirm.show({
			title: 'Decline this invitation?',
			message: `${preview?.invited_by ?? 'The sender'} is told you said no. They can invite you again.`,
			confirmLabel: 'Decline',
			tone: 'danger',
			onConfirm: () => answer('decline')
		});
	const viewTenancies = () =>
		NavigationHelper.replace({ pathname: ScreenRoutes.Tab.tenancy_screen });
	const goHome = () => NavigationHelper.replace({ pathname: ScreenRoutes.Tab.home_screen });

	if (!token) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={WarningCircleIcon}
					title="This link is missing its invitation"
					message="Open the link from your email again."
					actionLabel="Go home"
					onAction={goHome}
				/>
			</Container>
		);
	}

	if (outcome) {
		const text = {
			joined: ['You joined the tenancy', 'You are now a tenant of this place.'],
			waiting: [
				'You said yes',
				'The landlord still has to approve it. We will tell you when they do.'
			],
			declined: ['Invitation declined', 'The sender has been told.']
		}[outcome];
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={outcome === 'declined' ? HandWavingIcon : CheckCircleIcon}
					title={text[0]}
					message={text[1]}
					actionLabel={outcome === 'declined' ? 'Go home' : 'View your tenancies'}
					onAction={outcome === 'declined' ? goHome : viewTenancies}
				/>
			</Container>
		);
	}

	if (loading) {
		return (
			<Container edges={['bottom']}>
				<SkeletonBlock height={180} radius={Radius.card} />
			</Container>
		);
	}

	if (!isAuthenticated) {
		return (
			<Container
				edges={['bottom']}
				footer={
					<View style={themeStyle.footer}>
						<Button
							label="Create an account"
							onPress={() =>
								NavigationHelper.push({
									pathname: ScreenRoutes.Auth.sign_up_screen,
									params: { redirect: returnHere, invited: '1' }
								})
							}
						/>
						<Button
							label="Log in"
							variant="tonal"
							onPress={() => NavigationHelper.login(returnHere)}
						/>
					</View>
				}
			>
				<View style={themeStyle.heading}>
					<IconTile icon={EnvelopeOpenIcon} size={56} />
					<Text accessibilityRole="header" style={themeStyle.title}>
						You&apos;ve been invited to join a tenancy
					</Text>
					<Text style={themeStyle.body}>
						Log in or create an account with the email address this invitation was sent to. We will
						bring you back here to accept it.
					</Text>
				</View>
			</Container>
		);
	}

	if (!isTenant) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={WarningCircleIcon}
					title="Invitations are for tenant accounts"
					message="You are signed in as a landlord. Log in with the tenant account this invitation was sent to."
				/>
			</Container>
		);
	}

	if (problem || !preview) {
		return (
			<Container edges={['bottom']}>
				<EmptyState
					icon={WarningCircleIcon}
					title="This invitation can't be used"
					message={`${problem || 'It is invalid or has expired.'} Ask the sender for a new one.`}
					actionLabel="Go home"
					onAction={() => {
						void PendingInvitation.clear();
						goHome();
					}}
				/>
			</Container>
		);
	}

	return (
		<Container
			edges={['bottom']}
			footer={
				<View style={themeStyle.footer}>
					<Button label="Accept invitation" onPress={() => answer('accept')} />
					<Button label="Decline" variant="quiet" onPress={confirmDecline} />
				</View>
			}
		>
			<View style={themeStyle.heading}>
				<Text accessibilityRole="header" style={themeStyle.title}>
					Join a tenancy
				</Text>
				<Text style={themeStyle.body}>
					Sign in with the email this invitation was sent to, then accept it to join.
				</Text>
			</View>
			{error ? <Banner title={error} /> : null}
			<Card>
				<View style={themeStyle.row}>
					<IconTile icon={EnvelopeOpenIcon} size={44} />
					<View style={themeStyle.text}>
						<Text style={themeStyle.cardTitle}>{preview.property_name}</Text>
						<Text style={themeStyle.note}>{preview.unit_name}</Text>
					</View>
				</View>
				<Text style={themeStyle.note}>
					{`${preview.invited_by ? `${preview.invited_by} invited you` : "You've been invited"}${preview.is_primary ? ' as the primary tenant' : ''}. Expires ${TimeHelper.formatDate(preview.expires_at)}.`}
				</Text>
			</Card>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		heading: { gap: 10 },
		footer: { gap: 10 },
		title: { ...Type.largeTitle, color: color.Text },
		body: { ...Type.body, color: color.TextSecondary },
		row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		text: { flex: 1, gap: 2 },
		cardTitle: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary }
	});
