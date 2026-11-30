import { User } from '@/@types/auth/type';
import { isException } from '@/api/api-helper';
import { handleAuthUpdateProfile } from '@/api/services/auth/action';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

export default function useProfileForm(profile: User | null) {
	const [first, setFirst] = useState(profile?.first_name ?? '');
	const [last, setLast] = useState(profile?.last_name ?? '');
	const [phone, setPhone] = useState(profile?.phone_number ?? '');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [saved, setSaved] = useState(false);
	const [pending, setPending] = useState(false);

	const changed =
		first !== (profile?.first_name ?? '') ||
		last !== (profile?.last_name ?? '') ||
		phone !== (profile?.phone_number ?? '');

	const edit = (setter: (value: string) => void) => (value: string) => {
		setter(value);
		setSaved(false);
		setErrors({});
	};

	const save = async () => {
		if (!FormValidation.isFilled(first) || !FormValidation.isFilled(last)) {
			setErrors({
				first_name: FormValidation.isFilled(first) ? '' : 'Enter your first name.',
				last_name: FormValidation.isFilled(last) ? '' : 'Enter your last name.'
			});
			return;
		}
		setPending(true);
		const failure = await handleAuthUpdateProfile({
			first_name: first.trim(),
			last_name: last.trim(),
			phone_number: phone.trim()
		});
		setPending(false);
		if (failure && isException(failure)) {
			setErrors({ ...FieldErrors(failure), form: ErrorMessage(failure).title });
			return;
		}
		setSaved(true);
	};

	return {
		first,
		last,
		phone,
		errors,
		saved,
		pending,
		changed,
		setFirst: edit(setFirst),
		setLast: edit(setLast),
		setPhone: edit(setPhone),
		save
	};
}
