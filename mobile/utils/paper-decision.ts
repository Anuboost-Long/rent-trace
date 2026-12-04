import { PaperVersion } from '@/@types/records/type';

const SHORT = { CONFIRMED: 'Admin confirmed it', FLAG_UPHELD: 'Admin upheld the flag' } as const;

/** One line for a paper row, or null when no admin has decided on this version. */
export const adminDecisionSummary = (version: PaperVersion) =>
	version.admin_decision ? SHORT[version.admin_decision.outcome] : null;

/** The summary with the admin's reason, for the version details. */
export const adminDecisionDetail = (version: PaperVersion) => {
	const decision = version.admin_decision;
	return decision ? `${SHORT[decision.outcome]}: ${decision.reason}` : null;
};
