import { Invitation } from '@/@types/tenancy/type';
import { isException } from '@/api/api-helper';
import { handleAcceptInvitation, handleDeclineInvitation } from '@/api/services/tenancy/action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import { Confirm } from '@/components/common/confirm';
import IconTile from '@/components/common/icon-tile';
import StatusPill from '@/components/common/status-pill';
import { Permission } from '@/constants/permissions';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { TimeHelper } from '@/utils/time-helper';
import { EnvelopeOpenIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function InvitationCard({ invitation }: Readonly<{ invitation: Invitation }>) {
	const { themeStyle } = useThemeStyle(styles);
	const [error, setError] = useState('');
	const canAccept = invitation.waiting_on.includes('INVITEE');
	const mayAccept = usePermission().can(Permission.TenancyAcceptInvitation);
	const needsLandlord =
		invitation.requested_by_tenant && invitation.waiting_on.includes('LANDLORD');

	const accept = async () => {
		setError('');
		const result = await handleAcceptInvitation(invitation.id);
		if (result && isException(result)) setError(ErrorMessage(result).title);
	};

	const decline = () =>
		Confirm.show({
			title: 'Decline this invitation?',
			message: `${invitation.invited_by ?? 'The sender'} is told you said no. They can invite you again.`,
			confirmLabel: 'Decline',
			tone: 'danger',
			onConfirm: async () => {
				const result = await handleDeclineInvitation(invitation.id);
				if (result && isException(result)) setError(ErrorMessage(result).title);
			}
		});

	return (
		<Card>
			<View style={themeStyle.top}>
				<IconTile icon={EnvelopeOpenIcon} size={44} />
				<View style={themeStyle.text}>
					<Text
						style={themeStyle.title}
					>{`${invitation.property_name}, ${invitation.unit_name}`}</Text>
					<Text style={themeStyle.note}>
						{`${invitation.invited_by ? `${invitation.invited_by} invited you` : "You've been invited"}${invitation.is_primary ? ' as the primary tenant' : ''}.`}
					</Text>
				</View>
			</View>
			<Text
				style={themeStyle.note}
			>{`Expires ${TimeHelper.formatDate(invitation.expires_at)}.`}</Text>
			{needsLandlord && canAccept ? (
				<Text style={themeStyle.note}>The landlord also has to approve before you join.</Text>
			) : null}
			{error ? <Banner title={error} /> : null}
			{canAccept ? (
				mayAccept ? (
					<>
						<Button label="Accept invitation" onPress={accept} />
						<Button label="Decline" variant="quiet" onPress={decline} />
					</>
				) : null
			) : (
				<>
					<StatusPill label="You accepted. Waiting for the landlord" tone="warning" />
					<Button label="Decline instead" variant="quiet" onPress={decline} />
				</>
			)}
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary }
	});
