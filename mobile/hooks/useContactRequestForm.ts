import { isException } from '@/api/api-helper';
import { handleSendContactRequest } from '@/api/services/contact/action';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { useState } from 'react';

const MAX_MESSAGE = 1000;

export default function useContactRequestForm(listingId: number, onSent: () => void) {
	const [message, setMessage] = useState('');
	const [unitId, setUnitId] = useState<number | null>(null);
	const [error, setError] = useState('');
	const [failure, setFailure] = useState('');
	const [pending, setPending] = useState(false);

	const submit = async () => {
		setFailure('');
		if (message.trim() === '') {
			setError('Write a short message to the landlord.');
			return;
		}
		setError('');
		setPending(true);
		const result = await handleSendContactRequest({
			listing_id: listingId,
			unit_id: unitId,
			message: message.trim()
		});
		setPending(false);
		if (result && isException(result)) {
			const fields = FieldErrors(result);
			const detail = fields.message ?? fields.non_field_errors ?? fields.detail;
			setError(fields.message ?? '');
			setFailure(detail ?? ErrorMessage(result).title);
			return;
		}
		onSent();
	};

	return {
		message,
		unitId,
		error,
		failure,
		pending,
		maxLength: MAX_MESSAGE,
		setUnitId,
		setMessage: (value: string) => {
			setMessage(value);
			setError('');
		},
		submit
	};
}
