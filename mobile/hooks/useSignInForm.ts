import { isException } from '@/api/api-helper';
import { NOT_A_TENANT, handleAuthSignIn } from '@/api/services/auth/action';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

type Banner = { title: string; message: string } | null;

const NOT_A_TENANT_BANNER = {
	title: 'This app is for tenants for now',
	message: 'Landlords and admins can use the web app.'
};

export default function useSignInForm() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
	const [banner, setBanner] = useState<Banner>(null);
	const [pending, setPending] = useState(false);

	const validate = () => {
		const errors: Record<string, string> = {};
		if (!FormValidation.isEmail(email)) errors.email = 'Enter the email you signed up with.';
		if (!FormValidation.isFilled(password)) errors.password = 'Enter your password.';
		setFieldErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const submit = async () => {
		setBanner(null);
		if (!validate()) return;
		setPending(true);
		const failure = await handleAuthSignIn({ email: email.trim(), password });
		setPending(false);
		if (!failure) return;
		if (!isException(failure)) return;
		if (failure.error.code === NOT_A_TENANT) return setBanner(NOT_A_TENANT_BANNER);
		setFieldErrors(FieldErrors(failure));
		const { title, subtitle } = ErrorMessage(failure);
		setBanner({ title, message: subtitle });
	};

	return {
		email,
		password,
		fieldErrors,
		banner,
		pending,
		setEmail: (value: string) => {
			setEmail(value);
			setFieldErrors((prev) => ({ ...prev, email: '' }));
		},
		setPassword: (value: string) => {
			setPassword(value);
			setFieldErrors((prev) => ({ ...prev, password: '' }));
		},
		submit
	};
}
