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
	id: number;
	name: string;
	is_primary: boolean;
	joined_at: string;
};

export type MyTenancyDetail = MyTenancy & {
	housemates: Housemate[];
	unit_conditions: Condition[];
};
