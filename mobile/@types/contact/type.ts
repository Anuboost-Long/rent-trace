export type ContactRequest = {
	id: number;
	status: string;
	message: string;
	created_at: string;
	decided_at: string | null;
	listing: { id: number; title: string; suburb: string; state: string };
	unit: { id: number; name: string } | null;
	landlord: { name: string; email: string; phone_number: string | null } | null;
};

export type SendContactBody = {
	listing_id: number;
	unit_id: number | null;
	message: string;
};
