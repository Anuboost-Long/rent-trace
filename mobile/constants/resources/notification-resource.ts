import { ScreenRoutes } from '@/constants/screen';

type Destination = (subjectId: number | null) => string | null;

const tenancy: Destination = (id) => (id ? ScreenRoutes.Main.tenancy(id) : null);
const issue: Destination = (id) => (id ? ScreenRoutes.Main.issue(id) : null);

/** Where a tenant lands when they open a notification, matching the web app's destinations. */
const TENANT: Record<string, Destination> = {
	CONTACT_REQUEST_ACCEPTED: () => ScreenRoutes.Main.requests_screen,
	CONTACT_REQUEST_DECLINED: () => ScreenRoutes.Main.requests_screen,
	CONTACT_REQUEST_REVOKED: () => ScreenRoutes.Main.requests_screen,
	TENANCY_INVITATION_RECEIVED: () => ScreenRoutes.Tab.tenancy_screen,
	TENANCY_HOUSEMATE_APPROVED: () => ScreenRoutes.Tab.tenancy_screen,
	TENANCY_HOUSEMATE_DECLINED: () => ScreenRoutes.Tab.tenancy_screen,
	TENANCY_STARTED: tenancy,
	TENANCY_ENDED: tenancy,
	TENANCY_CANCELLED: tenancy,
	TENANCY_TERMS_PROPOSED: tenancy,
	TENANCY_TERMS_CHANGED: tenancy,
	CONDITION_EVIDENCE_APPROVED: tenancy,
	CONDITION_EVIDENCE_REJECTED: tenancy,
	REVIEW_CASE_DECIDED: tenancy,
	MAINTENANCE_ACKNOWLEDGED: issue,
	MAINTENANCE_STARTED: issue,
	MAINTENANCE_CLOSURE_PROPOSED: issue,
	MAINTENANCE_CLOSURE_REJECTED: issue,
	MAINTENANCE_PROVIDER_ASSIGNED: issue,
	MAINTENANCE_CLOSED: issue
};

export const tenantNotificationRoute = (kind: string, subjectId: number | null) =>
	TENANT[kind]?.(subjectId) ?? null;
