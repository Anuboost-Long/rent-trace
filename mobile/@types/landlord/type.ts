export type Paged<T> = {
  items: T[];
  count: number;
  page: number;
  total_pages: number;
  loading: boolean;
  loading_more: boolean;
  error: string;
};

export type Owner = {
  id?: number;
  first_name: string;
  last_name: string;
  email?: string;
} | null;

export type PropertyStatus =
  "ACTIVE" | "INACTIVE" | "UNDER_MAINTENANCE" | "ARCHIVED";
export type ListingStatus =
  | "DRAFT"
  | "AVAILABLE"
  | "PARTIALLY_AVAILABLE"
  | "FULLY_OCCUPIED"
  | "UNLISTED"
  | "SUSPENDED"
  | "ARCHIVED";

export type PropertySummary = {
  id: number;
  property_name: string | null;
  address_line_1: string;
  address_line_2: string | null;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
  property_type: string;
  property_status: PropertyStatus;
  listing_status: ListingStatus;
  owner: Owner;
  unit_count: number;
  created_at: string;
};

export type OccupancyStatus =
  "VACANT" | "PARTIALLY_OCCUPIED" | "OCCUPIED" | "UNAVAILABLE";

export type LandlordUnit = {
  id: number;
  name: string;
  unit_number: string | null;
  unit_type: string;
  description: string | null;
  is_public: boolean;
  occupancy_status: OccupancyStatus;
  rent_amount: string | null;
  rent_frequency: string | null;
  max_occupants: number | null;
};

export type PropertyFile = {
  id: number;
  unit_id: number | null;
  kind: "PHOTO" | "DOCUMENT";
  caption: string | null;
  is_cover: boolean;
  sort_order: number;
  original_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export type PropertyDetail = PropertySummary & {
  public_description: string | null;
  private_notes: string | null;
  updated_at: string;
  owners: {
    owner: NonNullable<Owner>;
    is_primary_owner: boolean;
    ownership_percentage: string | null;
    valid_from: string;
  }[];
  units: LandlordUnit[];
  files: PropertyFile[];
};

export type LandlordTenancySummary = {
  id: number;
  reference_no: string;
  status: "DRAFT" | "PENDING" | "ACTIVE" | "ENDED" | "CANCELLED";
  start_date: string;
  end_date: string | null;
  unit: { id: number; name: string; unit_type?: string };
  property: { id: number; name: string | null; suburb: string; state?: string };
  tenant_count: number;
  pending_invitations: number;
};

export type LandlordOverview = {
  properties: { properties: number; units: number } | null;
  tenancies: {
    by_status: Record<string, number>;
    ending_soon: number;
    pending_invitations: number;
    expired_invitations: number;
  } | null;
};

export type LandlordContactRequest = {
  id: number;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "CANCELLED" | "REVOKED";
  message: string;
  created_at: string;
  decided_at: string | null;
  listing: { id: number; title: string; suburb: string; state: string };
  unit: { id: number; name: string } | null;
  tenant: { first_name: string; last_name: string };
  tenant_contact: { email: string; phone_number: string | null } | null;
};

export type LandlordInvitation = {
  id: number;
  email: string;
  is_primary: boolean;
  status: "PENDING" | "ACCEPTED" | "DECLINED" | "REVOKED" | "EXPIRED";
  requested_by_tenant: boolean;
  requested_by: string | null;
  invitee_accepted_at: string | null;
  waiting_on: ("LANDLORD" | "INVITEE")[];
  expires_at: string;
  created_at: string;
};

export type LandlordTenancyDetail = {
  id: number;
  reference_no: string;
  status: "DRAFT" | "PENDING" | "ACTIVE" | "ENDED" | "CANCELLED";
  tenancy_type: string;
  start_date: string;
  end_date: string | null;
  notes: string | null;
  rent_amount: string | null;
  rent_frequency: string | null;
  bond_amount: string | null;
  currency: string;
  unit: {
    id: number;
    name: string;
    unit_type?: string;
    description?: string | null;
  };
  property: {
    id: number;
    name: string | null;
    address_line_1?: string;
    suburb: string;
    state?: string;
    postcode?: string;
  };
  max_occupants: number | null;
  people_count: number;
  tenants: {
    user_id: number;
    first_name: string;
    last_name: string;
    is_primary: boolean;
    joined_at: string;
  }[];
  invitations: LandlordInvitation[];
  pending_change: import("./../tenancy/type").TermChange | null;
  term_history: import("./../tenancy/type").TermChange[];
};

export type ProviderLink = {
  property_id: number;
  property_name: string;
  is_recommended: boolean;
  contract_notes: string | null;
};

export type Provider = {
  id: number;
  business_name: string;
  contact_name: string | null;
  phone_number: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  description: string | null;
  categories: { code: string; name: string }[];
  properties: ProviderLink[];
};

export type LandlordEvidence = {
  id: number;
  status: string;
  title: string;
  description: string | null;
  observed_at: string;
  record_id: number;
  unit_id: number;
  tenancy_id: number;
  author: string;
  rejection_reason: string | null;
  information_request: string | null;
  information_reply: string | null;
  information_thread: {
    kind: "QUESTION" | "REPLY";
    by: string;
    text: string;
    at: string;
  }[];
  photos: { id: number; name: string }[];
  escalated_at: string | null;
  admin_reason: string | null;
  submitted_at: string | null;
};

export type UnitCondition = {
  id: number;
  title: string;
  description: string;
  observed_at: string;
  unit_id: number;
  is_shown_to_tenants: boolean;
  version_no: number;
  updated_at: string;
};
