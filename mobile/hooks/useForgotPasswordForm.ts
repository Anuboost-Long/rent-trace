import { isException } from '@/api/api-helper';
import { handleAuthForgotPassword } from '@/api/services/auth/action';
import { AuthErrorMessage } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

export default function useForgotPasswordForm() {
	const [email, setEmail] = useState('');
	const [fieldError, setFieldError] = useState('');
	const [failure, setFailure] = useState('');
	const [sentTo, setSentTo] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	const submit = async () => {
		setFailure('');
		if (!FormValidation.isEmail(email)) {
			setFieldError('Enter the email you use for RentTrace.');
			return;
		}
		setFieldError('');
		setPending(true);
		const result = await handleAuthForgotPassword(email.trim());
		setPending(false);
		if (result && isException(result)) {
			setFailure(AuthErrorMessage(result).title);
			return;
		}
		setSentTo(email.trim());
	};

	return {
		email,
		fieldError,
		failure,
		sentTo,
		pending,
		setEmail: (value: string) => {
			setEmail(value);
			setFieldError('');
		},
		submit,
		editEmail: () => setSentTo(null)
	};
}
