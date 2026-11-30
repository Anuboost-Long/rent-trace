import { isException } from '@/api/api-helper';
import { handleInviteTenant } from '@/api/services/landlord/tenancy-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import LabelInput from '@/components/input/label-input';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { StarIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { Switch } from 'react-native';

export default function InviteTenantSheet({
	tenancyId,
	onClose
}: Readonly<{ tenancyId: number; onClose: () => void }>) {
	const { theme } = useThemeStyle(() => ({}));
	const [email, setEmail] = useState('');
	const [primary, setPrimary] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});

	const submit = async () => {
		if (!FormValidation.isEmail(email.trim()))
			return setErrors({ email: 'Enter a valid email address.' });
		const result = await handleInviteTenant(tenancyId, email.trim(), primary);
		if (result && isException(result)) {
			return setErrors({
				...FieldErrors(result),
				form: ErrorMessage(result).title
			});
		}
		onClose();
	};

	return (
		<BottomSheet
			visible
			title="Invite a tenant"
			onClose={onClose}
			footer={<Button label="Send invitation" onPress={submit} />}
		>
			{errors.form && !errors.email ? <Banner title={errors.form} /> : null}
			<LabelInput
				label="Their email"
				value={email}
				onChangeText={(value) => {
					setEmail(value);
					setErrors({});
				}}
				errorMessage={errors.email}
				keyboardType="email-address"
				autoCapitalize="none"
				autoComplete="email"
				helperText="They get an email link that lasts 7 days."
			/>
			<ListGroup>
				<ListRow
					icon={StarIcon}
					title="Primary tenant"
					subtitle="The main contact for this tenancy"
					trailing={
						<Switch
							accessibilityLabel="Primary tenant"
							value={primary}
							onValueChange={setPrimary}
							trackColor={{
								false: theme.colors.SurfaceMuted,
								true: theme.colors.Primary
							}}
							thumbColor={theme.colors.Surface}
						/>
					}
				/>
			</ListGroup>
		</BottomSheet>
	);
}
