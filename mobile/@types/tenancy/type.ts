export type TenancyStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'ENDED' | 'CANCELLED';

export type Condition = {
	id: number;
	title: string;
	description: string | null;
	observed_at: string;
};

export type MyTenancy = {
	id: number;
	reference_no: string;
	status: TenancyStatus;
	start_date: string;
	end_date: string | null;
	rent_amount: string | null;
	rent_frequency: string | null;
	bond_amount: string | null;
	currency: string;
	unit: {
		id: number;
		name: string;
		unit_type: string;
		description: string | null;
	};
	property: {
		id: number;
		name: string | null;
		address_line_1: string;
		address_line_2: string | null;
		suburb: string;
		state: string;
		postcode: string;
	};
	landlord: string | null;
	is_primary: boolean;
	joined_at: string;
	left_at: string | null;
	is_current: boolean;
	max_occupants: number | null;
	people_count: number;
};

export type Housemate = {
	first_name: string;
	last_name: string;
	is_primary: boolean;
};

export type MoneyTerms = {
	rent_amount: string | null;
	rent_frequency: string | null;
	bond_amount: string | null;
};

export type TermChange = {
	id: number;
	status: 'PENDING' | 'EXPIRED' | 'APPLIED' | 'DECLINED' | 'WITHDRAWN' | 'SUPERSEDED' | 'CLOSED';
	proposed_by: string | null;
	created_at: string;
	decided_at: string | null;
	expires_at: string;
	before: MoneyTerms;
	after: MoneyTerms;
	approvals: { name: string; decision: 'APPROVED' | 'DECLINED' | null }[];
	my_decision: 'APPROVED' | 'DECLINED' | null;
};

export type HousemateRequest = {
	id: number;
	email: string;
	status: string;
	waiting_on: string[];
	created_at: string;
	expires_at: string;
};

export type MyTenancyDetail = MyTenancy & {
	housemates: Housemate[];
	housemate_requests: HousemateRequest[];
	unit_conditions: Condition[];
	pending_change: TermChange | null;
	term_history: TermChange[];
};

export type Tradesperson = {
	id: number;
	business_name: string;
	contact_name: string | null;
	phone_number: string | null;
	email: string | null;
	website: string | null;
	address: string | null;
	description: string | null;
	is_recommended: boolean;
	categories: { code: string; name: string }[];
};

export type InformationMessage = {
	kind: 'QUESTION' | 'REPLY';
	by: string;
	text: string;
	at: string;
};

export type ReportedCondition = {
	id: number;
	record_id: number;
	status: string;
	title: string;
	description: string | null;
	observed_at: string;
	escalated_at: string | null;
	admin_reason: string | null;
	rejection_reason: string | null;
	information_request: string | null;
	information_thread: InformationMessage[];
	photos: { id: number; name: string }[];
};

export type ChangeRequest = {
	key: string;
	id: number;
	kind: 'Correction' | 'Removal';
	heading: string;
	detail: string;
	status: string;
	submitted_at: string;
	admin_reason: string | null;
	record_ids: number[];
	requester_side?: 'TENANT' | 'LANDLORD';
};

export type Invitation = {
	id: number;
	property_name: string;
	unit_name: string;
	invited_by: string | null;
	is_primary: boolean;
	requested_by_tenant: boolean;
	joined: boolean;
	waiting_on: ('LANDLORD' | 'INVITEE')[];
	expires_at: string;
};
