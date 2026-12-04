import { User } from '@/@types/auth/type';
import { isException } from '@/api/api-helper';
import {
	handleAuthRemovePicture,
	handleAuthSetPicture,
	handleAuthUpdateProfile
} from '@/api/services/auth/action';
import { Success } from '@/components/common/success-dialog';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { PickedFile } from '@/utils/file-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { useState } from 'react';

export default function useProfileForm(profile: User | null) {
	const [first, setFirst] = useState(profile?.first_name ?? '');
	const [last, setLast] = useState(profile?.last_name ?? '');
	const [phone, setPhone] = useState(profile?.phone_number ?? '');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [saved, setSaved] = useState(false);
	const [pending, setPending] = useState(false);
	const [newPicture, setNewPicture] = useState<PickedFile | null>(null);
	const [removePicture, setRemovePicture] = useState(false);

	const fieldsChanged =
		first !== (profile?.first_name ?? '') ||
		last !== (profile?.last_name ?? '') ||
		phone !== (profile?.phone_number ?? '');
	const changed = fieldsChanged || newPicture !== null || removePicture;

	const stagePicture = (file: PickedFile) => {
		setNewPicture(file);
		setRemovePicture(false);
		setSaved(false);
		setErrors({});
	};

	const discardPicture = () => {
		if (newPicture) setNewPicture(null);
		else setRemovePicture(true);
		setSaved(false);
	};

	const keepPicture = () => setRemovePicture(false);

	const edit = (setter: (value: string) => void) => (value: string) => {
		setter(value);
		setSaved(false);
		setErrors({});
	};

	const sendChanges = async () => {
		const details = fieldsChanged
			? await handleAuthUpdateProfile({
					first_name: first.trim(),
					last_name: last.trim(),
					phone_number: phone.trim()
				})
			: null;
		if (details && isException(details)) return details;
		if (newPicture) {
			const upload = await handleAuthSetPicture({
				uri: newPicture.uri,
				mimeType: newPicture.mimeType,
				fileName: newPicture.name
			});
			return upload && isException(upload) ? upload : null;
		}
		const removal = removePicture ? await handleAuthRemovePicture() : null;
		return removal && isException(removal) ? removal : null;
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
		const failure = await sendChanges();
		setPending(false);
		if (failure) {
			setErrors({ ...FieldErrors(failure), form: ErrorMessage(failure).title });
			return;
		}
		setNewPicture(null);
		setRemovePicture(false);
		setSaved(true);
		Success.show('Profile updated', 'Your profile was updated successfully.');
	};

	return {
		first,
		last,
		phone,
		errors,
		saved,
		pending,
		changed,
		newPicture,
		removePicture,
		stagePicture,
		discardPicture,
		keepPicture,
		setFirst: edit(setFirst),
		setLast: edit(setLast),
		setPhone: edit(setPhone),
		save
	};
}
