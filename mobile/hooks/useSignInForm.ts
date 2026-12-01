import { isException } from '@/api/api-helper';
import { ADMIN_ACCOUNT, handleAuthSignIn } from '@/api/services/auth/action';
import { AuthErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useState } from 'react';

type Banner = { title: string; message: string } | null;

const ADMIN_BANNER = {
	title: 'Admins use the web app',
	message: 'Log in to the admin app in a browser instead.'
};

export default function useSignInForm(redirect?: string) {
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
		if (!failure) return NavigationHelper.afterSignIn(redirect);
		if (!isException(failure)) return;
		if (failure.error.code === ADMIN_ACCOUNT) return setBanner(ADMIN_BANNER);
		setFieldErrors(FieldErrors(failure));
		const { title, subtitle } = AuthErrorMessage(failure);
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
