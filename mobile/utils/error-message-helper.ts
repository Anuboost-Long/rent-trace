import { Exception } from '@/api/api-helper';
import { Alert } from '@/components/common/alert';

export type Message = { title: string; subtitle: string };

const GENERIC: Message = {
	title: 'Something went wrong',
	subtitle: 'Try again in a moment.'
};

/** A server error page (HTML) or a wall of text is not something to show a person. */
const readableText = (text: string) => {
	const trimmed = text.trim();
	return trimmed === '' || trimmed.startsWith('<') || trimmed.length > 300 ? null : trimmed;
};

/** The first readable sentence the server sent, whether it came as text, a list or a field-by-field object. */
const firstMessage = (data: unknown): string | null => {
	if (typeof data === 'string') return readableText(data);
	if (Array.isArray(data)) return data.length > 0 ? firstMessage(data[0]) : null;
	if (data && typeof data === 'object') {
		const record = data as Record<string, unknown>;
		if ('detail' in record) return firstMessage(record.detail);
		for (const [key, value] of Object.entries(record)) {
			if (key === 'code') continue;
			const found = firstMessage(value);
			if (found) return found;
		}
	}
	return null;
};

/** For the screens where a person signs in, signs up or resets a password. */
export const AuthErrorMessage = (exception: Exception): Message => {
	const { status } = exception.error;
	if (status === 403) {
		return {
			title: 'Verify your email first',
			subtitle: 'We sent a link to your inbox. Open it, then log in.'
		};
	}
	if (status === 401 || status === 400) {
		return {
			title: "That email and password don't match",
			subtitle: 'Try again or reset your password.'
		};
	}
	return ErrorMessage(exception);
};

/** For everywhere else: what the server said, or a plain fallback. */
export const ErrorMessage = (exception: Exception): Message => {
	const { status, data } = exception.error;
	if (status === null) {
		return {
			title: "Can't reach RentTrace",
			subtitle: 'Check your connection and try again.'
		};
	}
	if (status === 429) {
		return {
			title: 'Too many attempts',
			subtitle: 'Wait a minute, then try again.'
		};
	}
	const said = firstMessage(data);
	if (said) return { title: said, subtitle: '' };
	if (status === 401) return { title: 'Your session has ended', subtitle: 'Log in again.' };
	if (status === 403) return { title: "You can't do that", subtitle: '' };
	return GENERIC;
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
