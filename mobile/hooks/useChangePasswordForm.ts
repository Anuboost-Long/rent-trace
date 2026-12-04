import { isException } from '@/api/api-helper';
import { handleAuthChangePassword } from '@/api/services/auth/action';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

export default function useChangePasswordForm(needsCode: boolean) {
	const [current, setCurrent] = useState('');
	const [next, setNext] = useState('');
	const [code, setCode] = useState('');
	const [signOutOthers, setSignOutOthers] = useState(false);
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [changed, setChanged] = useState(false);
	const [pending, setPending] = useState(false);

	const edit = (setter: (value: string) => void) => (value: string) => {
		setter(value);
		setChanged(false);
		setErrors({});
	};

	const submit = async () => {
		const missing = {
			current_password: current ? '' : 'Enter your current password.',
			new_password: next ? '' : 'Enter a new password.',
			code: needsCode && !FormValidation.isFilled(code) ? 'Enter your authenticator code.' : ''
		};
		if (Object.values(missing).some(Boolean)) return setErrors(missing);
		setPending(true);
		const failure = await handleAuthChangePassword({
			current_password: current,
			new_password: next,
			sign_out_other_devices: signOutOthers,
			...(needsCode && { code: code.trim() })
		});
		setPending(false);
		if (failure && isException(failure)) {
			return setErrors({
				...FieldErrors(failure),
				form: ErrorMessage(failure).title
			});
		}
		setCurrent('');
		setNext('');
		setCode('');
		setChanged(true);
	};

	return {
		current,
		next,
		code,
		signOutOthers,
		errors,
		changed,
		pending,
		setCurrent: edit(setCurrent),
		setNext: edit(setNext),
		setCode: edit(setCode),
		setSignOutOthers,
		submit
	};
}
