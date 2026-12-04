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
	MAINTENANCE_CLOSED: issue,
	CONDITION_EVIDENCE_INFO_REQUESTED: tenancy,
	CONDITION_CORRECTION_DECIDED: tenancy,
	DATA_REMOVAL_DECIDED: tenancy,
	DOCUMENT_ADDED: tenancy,
	DOCUMENT_CONFIRMATION_REQUESTED: tenancy,
	DOCUMENT_SENT_TO_ADMIN: tenancy,
	DOCUMENT_DECIDED: tenancy
};

export const tenantNotificationRoute = (kind: string, subjectId: number | null) =>
	TENANT[kind]?.(subjectId) ?? null;

const landlordTenancy: Destination = (id) => (id ? ScreenRoutes.Main.landlord_tenancy(id) : null);

/** Where a landlord lands when they open a notification, matching the web app's destinations. */
const LANDLORD: Record<string, Destination> = {
	CONTACT_REQUEST_RECEIVED: () => ScreenRoutes.Main.landlord_requests_screen,
	CONTACT_REQUEST_CANCELLED: () => ScreenRoutes.Main.landlord_requests_screen,
	MAINTENANCE_REPORTED: issue,
	MAINTENANCE_CLOSURE_PROPOSED: issue,
	MAINTENANCE_CLOSURE_REJECTED: issue,
	MAINTENANCE_CLOSED: issue,
	TENANCY_TERMS_APPLIED: landlordTenancy,
	TENANCY_TERMS_DECLINED: landlordTenancy,
	TENANCY_HOUSEMATE_REQUESTED: landlordTenancy,
	TENANCY_INVITATION_ACCEPTED: landlordTenancy,
	TENANCY_INVITATION_DECLINED: landlordTenancy,
	CONDITION_EVIDENCE_SUBMITTED: landlordTenancy,
	REVIEW_CASE_DECIDED: landlordTenancy,
	CONDITION_EVIDENCE_INFO_PROVIDED: landlordTenancy,
	CONDITION_EVIDENCE_INFO_REQUESTED: landlordTenancy,
	CONDITION_CORRECTION_DECIDED: landlordTenancy,
	DATA_REMOVAL_DECIDED: landlordTenancy,
	DOCUMENT_ADDED: landlordTenancy,
	DOCUMENT_CONFIRMATION_REQUESTED: landlordTenancy,
	DOCUMENT_CONFIRMATION_ANSWERED: landlordTenancy,
	DOCUMENT_SENT_TO_ADMIN: landlordTenancy,
	DOCUMENT_DECIDED: landlordTenancy
};

export const landlordNotificationRoute = (kind: string, subjectId: number | null) =>
	LANDLORD[kind]?.(subjectId) ?? null;
