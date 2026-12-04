import { InformationMessage } from '@/@types/tenancy/type';
export type MaintenanceStatus = 'REPORTED' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'CLOSED';
export type MaintenancePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type MaintenanceIssue = {
	id: number;
	title: string;
	priority: MaintenancePriority;
	status: MaintenanceStatus;
	reported_at: string;
	closed_at: string | null;
	unit: { id: number; name: string };
	property: { id: number; name: string | null; suburb: string };
	reported_by_name: string;
	has_open_closure: boolean;
	category: { code: string; name: string } | null;
};

export type PaperConfirmation =
	| 'WAITING'
	| 'CONFIRMED'
	| 'FLAGGED'
	| 'EXPIRED'
	| 'ESCALATED'
	| 'INFORMATION_REQUESTED'
	| 'SUPERSEDED'
	| null;

export type AdminDecision = { outcome: 'CONFIRMED' | 'FLAG_UPHELD'; reason: string };

export type PaperVersion = {
	id: number;
	version_no: number;
	title: string;
	description: string | null;
	document_date: string | null;
	uploaded_by_name: string;
	uploaded_at: string;
	confirmation: PaperConfirmation;
	flag_reason: string | null;
	/** An admin's questions about this version and the answers, oldest first. */
	information_thread: InformationMessage[];
	/** Set once an admin decided on this version. */
	admin_decision?: AdminDecision | null;
	files: { id: number; name: string; mime_type: string; size_bytes: number }[];
};

export type Paper = {
	id: number;
	document_type: string;
	created_by_id: number;
	maintenance_issue_id: number | null;
	tenancy_id: number | null;
	current_version_id: number;
	versions: PaperVersion[];
};

export type IssuePhoto = {
	id: number;
	name: string;
	caption: string | null;
	added_by: string;
	added_at: string;
	is_mine: boolean;
};

export type ClosureOutcome = 'FIXED' | 'NOT_FIXED_NO_ACTION';

export type IssueHistoryEntry = {
	kind: string;
	to_status: MaintenanceStatus | null;
	actor: string;
	on_behalf_of: string | null;
	reason: string;
	created_at: string;
};

export type IssueAssignment = {
	provider: {
		business_name: string;
		contact_name: string | null;
		phone_number: string | null;
		email: string | null;
		website: string | null;
		address: string | null;
	};
	scheduled_at: string | null;
	completed_at: string | null;
};

export type IssueDetail = MaintenanceIssue & {
	description: string;
	tenancy_id: number | null;
	closure_outcome: ClosureOutcome | null;
	open_closure: {
		id: number;
		outcome: ClosureOutcome;
		reason: string;
		proposed_by: string;
		proposer_side: string;
		created_at: string;
	} | null;
	history: IssueHistoryEntry[];
	actions: string[];
	assignment: IssueAssignment | null;
	photos: IssuePhoto[];
	provider_options?: {
		id: number;
		business_name: string;
		is_recommended: boolean;
		matches_category: boolean;
	}[];
};
