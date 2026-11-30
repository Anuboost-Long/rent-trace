import { Exception } from '@/api/api-helper';
import { Alert } from '@/components/common/alert';

export type Message = { title: string; subtitle: string };

const GENERIC: Message = {
	title: 'Something went wrong',
	subtitle: 'Try again in a moment.'
};

export const ErrorMessage = (exception: Exception): Message => {
	const { status, data } = exception.error;
	if (status === null) {
		return {
			title: "Can't reach RentTrace",
			subtitle: 'Check your connection and try again.'
		};
	}
	if (status === 403) {
		return {
			title: 'Verify your email first',
			subtitle: 'We sent a link to your inbox. Open it, then log in.'
		};
	}
	if (status === 429) {
		return {
			title: 'Too many attempts',
			subtitle: 'Wait a minute, then try again.'
		};
	}
	if (status === 401 || status === 400) {
		return {
			title: "That email and password don't match",
			subtitle: 'Try again or reset your password.'
		};
	}
	return typeof data?.detail === 'string' ? { title: data.detail, subtitle: '' } : GENERIC;
};

export const FieldErrors = (exception: Exception) => {
	const data = exception.error.data ?? {};
	return Object.fromEntries(
		Object.entries(data).flatMap(([field, value]) =>
			field !== 'detail' && field !== 'code'
				? [[field, Array.isArray(value) ? String(value[0]) : String(value)]]
				: []
		)
	);
};

export const HandleError = (title: string, message?: string) => {
	Alert.show(title, message);
};
