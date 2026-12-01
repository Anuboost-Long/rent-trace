import { Housemate, HousemateRequest } from '@/@types/tenancy/type';
import { isException } from '@/api/api-helper';
import {
	handleInviteHousemate,
	handleWithdrawHousemate
} from '@/api/services/tenancy/extra-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import StatusPill from '@/components/common/status-pill';
import LabelInput from '@/components/input/label-input';
import { InvitationStatus } from '@/constants/resources/tenancy-detail-resource';
import { ErrorMessage } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { UserPlusIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

type HousematesSectionProp = {
	tenancyId: number;
	housemates: Housemate[];
	requests: HousemateRequest[];
	canInvite: boolean;
	current: boolean;
	maxPeople: number | null;
	peopleCount: number;
};

const waitingText = (waiting: string[]) =>
	waiting.includes('LANDLORD') && waiting.includes('INVITEE')
		? 'Waiting for your landlord and for them to accept'
		: waiting.includes('LANDLORD')
			? 'Waiting for your landlord'
			: 'Waiting for them to accept';

export default function HousematesSection({
	tenancyId,
	housemates,
	requests,
	canInvite,
	current,
	maxPeople,
	peopleCount
}: Readonly<HousematesSectionProp>) {
	const [inviting, setInviting] = useState(false);
	const [email, setEmail] = useState('');
	const [error, setError] = useState('');
	const full = maxPeople !== null && peopleCount >= maxPeople;

	const invite = async () => {
		if (!FormValidation.isEmail(email.trim())) return setError('Enter a valid email address.');
		setError('');
		const result = await handleInviteHousemate(tenancyId, email.trim(), current);
		if (result && isException(result)) return setError(ErrorMessage(result).title);
		setInviting(false);
		setEmail('');
	};

	const withdraw = async (id: number) => {
		const result = await handleWithdrawHousemate(tenancyId, id, current);
		if (result && isException(result)) setError(ErrorMessage(result).title);
	};

	return (
		<View style={styles.stack}>
			<ListGroup
				title="People"
				footer={maxPeople ? `Up to ${maxPeople} people can live here.` : undefined}
			>
				{housemates.map((person) => (
					<ListRow
						key={`${person.first_name} ${person.last_name}`}
						title={`${person.first_name} ${person.last_name}`}
						trailing={
							person.is_primary ? <StatusPill label="Primary tenant" tone="primary" /> : undefined
						}
					/>
				))}
			</ListGroup>
			{requests.length > 0 ? (
				<ListGroup title="Housemate requests you made">
					{requests.map((request) => {
						const status = InvitationStatus[request.status] ?? InvitationStatus.PENDING;
						return (
							<ListRow
								key={request.id}
								title={request.email}
								subtitle={
									request.waiting_on.length > 0 ? waitingText(request.waiting_on) : undefined
								}
								trailing={
									request.status === 'PENDING' ? (
										<Button
											label="Withdraw"
											variant="quiet"
											buttonStyle={styles.small}
											onPress={() => withdraw(request.id)}
										/>
									) : (
										<StatusPill {...status} />
									)
								}
							/>
						);
					})}
				</ListGroup>
			) : null}
			{error && !inviting ? <Banner title={error} /> : null}
			{canInvite ? (
				<Button
					label={full ? 'This place is full' : 'Invite a housemate'}
					variant="tonal"
					icon={UserPlusIcon}
					disable={full}
					onPress={() => setInviting(true)}
				/>
			) : null}
			{inviting ? (
				<BottomSheet
					visible
					title="Invite a housemate"
					onClose={() => {
						setInviting(false);
						setError('');
					}}
					footer={<Button label="Send request" onPress={invite} />}
				>
					{error ? <Banner title={error} /> : null}
					<LabelInput
						label="Their email"
						value={email}
						onChangeText={setEmail}
						keyboardType="email-address"
						autoCapitalize="none"
						autoComplete="email"
						textContentType="emailAddress"
						helperText="Your landlord and the other tenants approve before they join."
					/>
				</BottomSheet>
			) : null}
		</View>
	);
}

const styles = StyleSheet.create({
	stack: { gap: 16 },
	small: { height: 36, paddingHorizontal: 14 }
});
