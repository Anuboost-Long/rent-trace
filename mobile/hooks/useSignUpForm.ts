import { Role } from '@/@types/auth/type';
import { isException } from '@/api/api-helper';
import { handleAuthResendVerification, handleAuthSignUp } from '@/api/services/auth/action';
import { AuthErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useEffect, useState } from 'react';

export type SignUpStep = 'role' | 'details' | 'verify';

const RESEND_WAIT_SECONDS = 30;

export default function useSignUpForm(invitedAsTenant = false) {
	const [step, setStep] = useState<SignUpStep>(invitedAsTenant ? 'details' : 'role');
	const [role, setRole] = useState<Role>('TENANT');
	const [first, setFirst] = useState('');
	const [last, setLast] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [failure, setFailure] = useState('');
	const [pending, setPending] = useState(false);
	const [wait, setWait] = useState(0);

	useEffect(() => {
		if (wait <= 0) return;
		const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
		return () => clearTimeout(timer);
	}, [wait]);

	const clear = (field: string) => setErrors((prev) => ({ ...prev, [field]: '' }));

	const validate = () => {
		const next: Record<string, string> = {};
		if (!FormValidation.isFilled(first)) next.first_name = 'Enter your first name.';
		if (!FormValidation.isFilled(last)) next.last_name = 'Enter your last name.';
		if (!FormValidation.isEmail(email)) next.email = 'Enter a valid email address.';
		if (password.length < 12) next.password = 'Use at least 12 characters.';
		setErrors(next);
		return Object.keys(next).length === 0;
	};

	const submit = async () => {
		setFailure('');
		if (!validate()) return;
		setPending(true);
		const result = await handleAuthSignUp({
			email: email.trim(),
			password,
			first_name: first.trim(),
			last_name: last.trim(),
			role
		});
		setPending(false);
		if (result && isException(result)) {
			setErrors(FieldErrors(result));
			setFailure(AuthErrorMessage(result).title);
			return;
		}
		setWait(RESEND_WAIT_SECONDS);
		setStep('verify');
	};

	const resend = async () => {
		setFailure('');
		const result = await handleAuthResendVerification(email.trim());
		if (result) {
			setFailure(AuthErrorMessage(result).title);
			return;
		}
		setWait(RESEND_WAIT_SECONDS);
	};

	return {
		step,
		role,
		first,
		last,
		email,
		password,
		errors,
		failure,
		pending,
		wait,
		setRole,
		goToDetails: () => setStep('details'),
		goToRole: () => setStep('role'),
		setFirst: (value: string) => {
			setFirst(value);
			clear('first_name');
		},
		setLast: (value: string) => {
			setLast(value);
			clear('last_name');
		},
		setEmail: (value: string) => {
			setEmail(value);
			clear('email');
		},
		setPassword: (value: string) => {
			setPassword(value);
			clear('password');
		},
		submit,
		resend
	};
}
