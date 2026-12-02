import { Success } from '@/components/common/success-dialog';
import axios, { isAxiosError } from 'axios';

import { ApiKey, EndPoints, UnauthorizedStatus } from './api-config';
import { handleActivityEnd, handleActivityStart } from './services/activity/action';
import { handleClearPersistStorage, handleSetTokens } from './services/persist/action';
import { PersistAtom } from './services/persist/jotai';
import store from './store';
import { successTextFor } from './success-messages';

interface Config {
	url: string;
	params?: Record<string, unknown>;
	data?: unknown;
	method?: 'GET' | 'POST' | 'PATCH' | 'DELETE' | 'PUT';
	header?: Record<string, string>;
	unwrap?: boolean;
	authorized?: boolean;
	/** Skips the success popup for a call the person did not ask for. */
	quiet?: boolean;
}

type ApiError = {
	detail?: string;
	code?: string;
	[field: string]: unknown;
};

export type Exception = {
	error: {
		code: string;
		data: ApiError | null;
		message: string;
		status: number | null;
	};
};

export const isException = (result: unknown): result is Exception =>
	typeof result === 'object' && result !== null && 'error' in result;

const handleResponse = <T>({ data, ...meta }: { data: T }) => ({ data, meta });

const handleError = (error: unknown): Exception => {
	const response = isAxiosError(error) ? error.response : undefined;
	return {
		error: {
			status: response?.status ?? null,
			code: isAxiosError(error) ? (error.code ?? 'UNKNOWN') : 'UNKNOWN',
			message: response?.statusText ?? (error instanceof Error ? error.message : 'Unknown error'),
			data: (response?.data as ApiError | undefined) ?? null
		}
	};
};

let refreshing: Promise<boolean> | null = null;

const refreshTokens = () => {
	refreshing ??= (async () => {
		const { refresh_token } = store.get(PersistAtom);
		if (!refresh_token) return false;
		try {
			const { data } = await axios.post(
				EndPoints.auth_refresh,
				{ refresh_token },
				{ headers: { 'X-API-Key': ApiKey } }
			);
			await handleSetTokens({ token: data.access_token, refresh_token: data.refresh_token });
			return true;
		} catch {
			return false;
		} finally {
			refreshing = null;
		}
	})();
	return refreshing;
};

const POPUP_DELAY_MS = 350;

/** Waits for a closing sheet to finish, so the popup is never shown over it. */
const announceSuccess = ({ method = 'GET', url, quiet }: Config) => {
	if (method === 'GET' || quiet) return;
	const text = successTextFor(method, url);
	if (text) setTimeout(() => Success.show(text.title, text.message), POPUP_DELAY_MS);
};

const send = async ({ url, params, data, method = 'GET', header, authorized = true }: Config) => {
	const { token } = store.get(PersistAtom);
	handleActivityStart();
	try {
		return await axios.request({
			url,
			data,
			params,
			method,
			timeout: 15000,
			headers: {
				'X-API-Key': ApiKey,
				...(authorized && token && { Authorization: `Bearer ${token}` }),
				...header
			}
		});
	} finally {
		handleActivityEnd();
	}
};

export const ApiService = async (config: Config) => {
	try {
		const response = await send(config);
		announceSuccess(config);
		return config.unwrap ? response : handleResponse(response);
	} catch (error) {
		const formError = handleError(error);
		const expired = UnauthorizedStatus.includes(formError.error.status ?? 0);

		if (expired && config.authorized !== false) {
			if (await refreshTokens()) return retry(config);
			await handleClearPersistStorage();
		}
		if (config.unwrap) throw formError;
		return formError;
	}
};

const retry = async (config: Config) => {
	try {
		const response = await send(config);
		announceSuccess(config);
		return config.unwrap ? response : handleResponse(response);
	} catch (error) {
		const formError = handleError(error);
		if (config.unwrap) throw formError;
		return formError;
	}
};
