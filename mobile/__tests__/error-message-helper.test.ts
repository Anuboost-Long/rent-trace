import { Exception } from '@/api/api-helper';
import { AuthErrorMessage, ErrorMessage, FieldErrors } from '@/utils/error-message-helper';

const failure = (status: number | null, data: unknown = undefined) =>
	({ error: { status, data, code: undefined } }) as unknown as Exception;

describe('ErrorMessage', () => {
	it('says the app cannot reach the server when there is no status', () => {
		expect(ErrorMessage(failure(null)).title).toBe("Can't reach RentTrace");
	});

	it('prefers the sentence the server sent, whatever its shape', () => {
		expect(ErrorMessage(failure(400, { detail: 'Add a tenant first.' })).title).toBe(
			'Add a tenant first.'
		);
		expect(ErrorMessage(failure(400, ['Pick a unit.'])).title).toBe('Pick a unit.');
		expect(ErrorMessage(failure(400, { suburb: ['Enter the suburb.'] })).title).toBe(
			'Enter the suburb.'
		);
	});

	it('does not use sign-in wording for ordinary 400 and 403 answers', () => {
		expect(ErrorMessage(failure(400)).title).toBe('Something went wrong');
		expect(ErrorMessage(failure(403)).title).toBe("You can't do that");
	});

	it('says the session ended on a bare 401 and too many attempts on 429', () => {
		expect(ErrorMessage(failure(401)).title).toBe('Your session has ended');
		expect(ErrorMessage(failure(429)).title).toBe('Too many attempts');
	});
});

describe('AuthErrorMessage', () => {
	it('keeps the sign-in wording for sign-in screens', () => {
		expect(AuthErrorMessage(failure(401)).title).toBe("That email and password don't match");
		expect(AuthErrorMessage(failure(403)).title).toBe('Verify your email first');
	});

	it('falls back to the general message for other statuses', () => {
		expect(AuthErrorMessage(failure(500, { detail: 'Down for maintenance.' })).title).toBe(
			'Down for maintenance.'
		);
	});
});

describe('FieldErrors', () => {
	it('returns the first message per field and skips detail and code', () => {
		const errors = FieldErrors(
			failure(400, {
				email: ['Enter a valid email.'],
				detail: 'x',
				code: 'y',
				phone: 'Too short'
			})
		);
		expect(errors).toEqual({
			email: 'Enter a valid email.',
			phone: 'Too short'
		});
	});
});
