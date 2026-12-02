export const BaseUrl = process.env.API_BASE_URL ?? "http://localhost:8000/api";

const byEndpoint = (path: string) => `${BaseUrl}/${path}`;

const propertyApi = (root: string) => ({
  list: byEndpoint(`${root}/`),
  detail: (id: number | string) => byEndpoint(`${root}/${id}/`),
  units: (id: number | string) => byEndpoint(`${root}/${id}/units/`),
  unit: (id: number | string, unitId: number) =>
    byEndpoint(`${root}/${id}/units/${unitId}/`),
  unit_occupancy: (id: number | string, unitId: number) =>
    byEndpoint(`${root}/${id}/units/${unitId}/occupancy/`),
});

const tenancyApi = (root: string) => ({
  list: byEndpoint(`${root}/`),
  detail: (id: number | string) => byEndpoint(`${root}/${id}/`),
  invitations: (id: number | string) =>
    byEndpoint(`${root}/${id}/invitations/`),
  invitation_action: (id: number, invitationId: number, action: string) =>
    byEndpoint(`${root}/${id}/invitations/${invitationId}/${action}/`),
  action: (id: number, action: string) =>
    byEndpoint(`${root}/${id}/${action}/`),
  withdraw_terms: (id: number, changeId: number) =>
    byEndpoint(`${root}/${id}/changes/${changeId}/withdraw/`),
});

const propertyFiles = (root: string) => {
  const files = (id: number | string, unitId?: number | string) => {
    const unitPath = unitId ? "/units/" + unitId : "";
    return `${root}/${id}${unitPath}/files/`;
  };
  return {
    list: (id: number | string, unitId?: number | string) =>
      byEndpoint(files(id, unitId)),
    detail: (
      id: number | string,
      fileId: number | string,
      unitId?: number | string,
    ) => byEndpoint(`${files(id, unitId)}${fileId}/`),
    content: (
      id: number | string,
      fileId: number | string,
      unitId?: number | string,
    ) => byEndpoint(`${files(id, unitId)}${fileId}/content/`),
  };
};

export const EndPoints = {
  listings: {
    list: byEndpoint("public/listings/"),
    places: byEndpoint("public/listings/places/"),
    detail: (id: number | string) => byEndpoint(`public/listings/${id}/`),
    photo: (id: number | string, fileId: number | string) =>
      byEndpoint(`public/listings/${id}/photos/${fileId}/`),
  },
  property_files: {
    admin: propertyFiles("properties"),
    landlord: propertyFiles("landlord/properties"),
  },
  contact_requests: {
    tenant: {
      list: byEndpoint("tenant/contact-requests/"),
      cancel: (id: number) =>
        byEndpoint(`tenant/contact-requests/${id}/cancel/`),
    },
    admin: { list: byEndpoint("admin/contact-requests/") },
    landlord: {
      list: byEndpoint("landlord/contact-requests/"),
      respond: (id: number, action: string) =>
        byEndpoint(`landlord/contact-requests/${id}/${action}/`),
    },
  },
  overview: byEndpoint("overview/"),
  landlord_overview: byEndpoint("landlord/overview/"),
  admin_providers: {
    list: byEndpoint("admin/providers/"),
    categories: byEndpoint("admin/providers/categories/"),
  },
  property_providers: {
    list: (propertyId: number | string) =>
      byEndpoint(`landlord/properties/${propertyId}/providers/`),
    detail: (propertyId: number | string, providerId: number) =>
      byEndpoint(`landlord/properties/${propertyId}/providers/${providerId}/`),
  },
  providers: {
    list: byEndpoint("landlord/providers/"),
    detail: (id: number | string) => byEndpoint(`landlord/providers/${id}/`),
    categories: byEndpoint("landlord/providers/categories/"),
  },
  conditions: {
    list: byEndpoint("landlord/conditions/"),
    detail: (id: number) => byEndpoint(`landlord/conditions/${id}/`),
  },
  evidence: {
    mine: (tenancyId: number | string) =>
      byEndpoint(`tenant/tenancies/${tenancyId}/condition-evidence/`),
    withdraw: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/condition-evidence/${id}/cancel/`,
      ),
    unit: byEndpoint("landlord/condition-evidence/"),
    answer: (id: number, action: "approve" | "reject") =>
      byEndpoint(`landlord/condition-evidence/${id}/${action}/`),
    answer_admin: (id: number) =>
      byEndpoint(`landlord/condition-evidence/${id}/answer-admin/`),
    escalate_mine: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/condition-evidence/${id}/escalate/`,
      ),
    add_photo: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/condition-evidence/${id}/photos/`,
      ),
    photo: {
      tenant: (tenancyId: string, fileId: string) =>
        byEndpoint(
          `tenant/tenancies/${tenancyId}/condition-evidence/photos/${fileId}/`,
        ),
      landlord: (_tenancyId: string, fileId: string) =>
        byEndpoint(`landlord/condition-evidence/photos/${fileId}/`),
      admin: (_tenancyId: string, fileId: string) =>
        byEndpoint(`admin/review-cases/photos/${fileId}/`),
    },
    escalate_landlord: (id: number) =>
      byEndpoint(`landlord/condition-evidence/${id}/escalate/`),
    admin_unit: byEndpoint("admin/condition-evidence/"),
    admin_act: (
      id: number,
      action:
        "approve" | "reject" | "request-information" | "cancel" | "respond",
    ) => byEndpoint(`admin/condition-evidence/${id}/${action}/`),
    request_information: (id: number) =>
      byEndpoint(`landlord/condition-evidence/${id}/request-information/`),
    respond: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/condition-evidence/${id}/respond/`,
      ),
  },
  documents: {
    tenant: {
      list: (tenancyId: number | string) =>
        byEndpoint(`tenant/tenancies/${tenancyId}/documents/`),
      answer: (
        tenancyId: number,
        versionId: number,
        action: "confirm" | "flag" | "escalate",
      ) =>
        byEndpoint(
          `tenant/tenancies/${tenancyId}/documents/versions/${versionId}/${action}/`,
        ),
      answer_admin: (tenancyId: number, versionId: number) =>
        byEndpoint(
          `tenant/tenancies/${tenancyId}/documents/versions/${versionId}/answer-admin/`,
        ),
      versions: (tenancyId: number | string, documentId: number) =>
        byEndpoint(
          `tenant/tenancies/${tenancyId}/documents/${documentId}/versions/`,
        ),
      file: (tenancyId: number | string, fileId: number | string) =>
        byEndpoint(`tenant/tenancies/${tenancyId}/documents/files/${fileId}/`),
    },
    landlord: {
      list: byEndpoint("landlord/documents/"),
      versions: (documentId: number) =>
        byEndpoint(`landlord/documents/${documentId}/versions/`),
      escalate: (documentId: number, versionId: number) =>
        byEndpoint(
          `landlord/documents/${documentId}/versions/${versionId}/escalate/`,
        ),
      answer_admin: (documentId: number, versionId: number) =>
        byEndpoint(
          `landlord/documents/${documentId}/versions/${versionId}/answer-admin/`,
        ),
      file: (_tenancyId: number | string, fileId: number | string) =>
        byEndpoint(`landlord/documents/files/${fileId}/`),
    },
    admin: {
      list: byEndpoint("admin/documents/"),
      file: (_tenancyId: number | string, fileId: number | string) =>
        byEndpoint(`admin/documents/files/${fileId}/`),
      answer: (versionId: number, action: "confirm" | "flag" | "escalate") =>
        byEndpoint(`admin/documents/versions/${versionId}/${action}/`),
      cases: byEndpoint("admin/documents/cases/"),
      decide: (
        id: number,
        action: "approve" | "reject" | "request-information",
      ) => byEndpoint(`admin/documents/cases/${id}/${action}/`),
    },
  },
  corrections: {
    list: byEndpoint("admin/condition-corrections/"),
    detail: (id: number | string) =>
      byEndpoint(`admin/condition-corrections/${id}/`),
    decide: (id: number, action: "approve" | "reject") =>
      byEndpoint(`admin/condition-corrections/${id}/${action}/`),
    tenant: (tenancyId: number | string) =>
      byEndpoint(`tenant/tenancies/${tenancyId}/condition-corrections/`),
    tenant_withdraw: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/condition-corrections/${id}/cancel/`,
      ),
    admin_ask: byEndpoint("admin/condition-corrections/ask/"),
    admin_withdraw: (id: number) =>
      byEndpoint(`admin/condition-corrections/${id}/cancel/`),
    landlord: byEndpoint("landlord/condition-corrections/"),
    landlord_withdraw: (id: number) =>
      byEndpoint(`landlord/condition-corrections/${id}/cancel/`),
  },
  removals: {
    list: byEndpoint("admin/removal-requests/"),
    detail: (id: number | string) =>
      byEndpoint(`admin/removal-requests/${id}/`),
    decide: (id: number, action: "approve" | "reject") =>
      byEndpoint(`admin/removal-requests/${id}/${action}/`),
    tenant: (tenancyId: number | string) =>
      byEndpoint(`tenant/tenancies/${tenancyId}/removal-requests/`),
    tenant_withdraw: (tenancyId: number | string, id: number) =>
      byEndpoint(
        `tenant/tenancies/${tenancyId}/removal-requests/${id}/cancel/`,
      ),
    admin_ask: byEndpoint("admin/removal-requests/ask/"),
    admin_withdraw: (id: number) =>
      byEndpoint(`admin/removal-requests/${id}/cancel/`),
    landlord: byEndpoint("landlord/removal-requests/"),
    landlord_withdraw: (id: number) =>
      byEndpoint(`landlord/removal-requests/${id}/cancel/`),
  },
  reviewCases: {
    list: byEndpoint("admin/review-cases/"),
    decide: (
      id: number,
      action: "approve" | "reject" | "request-information",
    ) => byEndpoint(`admin/review-cases/${id}/${action}/`),
  },
  maintenance: {
    list: byEndpoint("maintenance/"),
    categories: byEndpoint("maintenance/categories/"),
    detail: (id: number | string) => byEndpoint(`maintenance/${id}/`),
    action: (id: number, path: string) =>
      byEndpoint(`maintenance/${id}/${path}/`),
    respond: (id: number, proposalId: number, answer: string) =>
      byEndpoint(`maintenance/${id}/closure/${proposalId}/${answer}/`),
    photos: (id: number) => byEndpoint(`maintenance/${id}/photos/`),
    photo: (id: number | string, fileId: number | string) =>
      byEndpoint(`maintenance/${id}/photos/${fileId}/`),
  },
  admin_maintenance: {
    list: byEndpoint("admin/maintenance/"),
    detail: (id: number | string) => byEndpoint(`admin/maintenance/${id}/`),
    action: (id: number, path: string) =>
      byEndpoint(`admin/maintenance/${id}/${path}/`),
    respond: (id: number, proposalId: number, answer: string) =>
      byEndpoint(`admin/maintenance/${id}/closure/${proposalId}/${answer}/`),
    photo: (id: number | string, fileId: number | string) =>
      byEndpoint(`admin/maintenance/${id}/photos/${fileId}/`),
  },
  notifications: {
    list: byEndpoint("notifications/"),
    unread_count: byEndpoint("notifications/unread-count/"),
    read_all: byEndpoint("notifications/read-all/"),
    read: (id: number) => byEndpoint(`notifications/${id}/read/`),
  },
  tenancies: tenancyApi("tenancies"),
  landlord_tenancies: tenancyApi("landlord/tenancies"),
  tenant_tenancies: {
    list: byEndpoint("tenant/tenancies/"),
    detail: (id: number | string) => byEndpoint(`tenant/tenancies/${id}/`),
    respond_terms: (id: number, changeId: number, answer: string) =>
      byEndpoint(`tenant/tenancies/${id}/changes/${changeId}/${answer}/`),
    providers: (id: number | string) =>
      byEndpoint(`tenant/tenancies/${id}/providers/`),
    request_housemate: (id: number) =>
      byEndpoint(`tenant/tenancies/${id}/invitations/`),
    withdraw_housemate: (id: number, invitationId: number) =>
      byEndpoint(
        `tenant/tenancies/${id}/invitations/${invitationId}/withdraw/`,
      ),
  },
  tenant_invitations: {
    list: byEndpoint("tenant/invitations/"),
    accept_by_id: (id: number) =>
      byEndpoint(`tenant/invitations/${id}/accept/`),
    accept: byEndpoint("tenant/invitations/accept/"),
    decline: byEndpoint("tenant/invitations/decline/"),
    decline_by_id: (id: number) =>
      byEndpoint(`tenant/invitations/${id}/decline/`),
    preview: byEndpoint("tenant/invitations/preview/"),
  },
  bans: {
    list: byEndpoint("bans/"),
    lift: (id: number) => byEndpoint(`bans/${id}/lift/`),
  },
  history: {
    list: byEndpoint("admin/change-history/"),
  },
  tokens: {
    list: byEndpoint("tokens/"),
    revoke: (id: number) => byEndpoint(`tokens/${id}/revoke/`),
  },
  access: {
    permissions: byEndpoint("access/permissions/"),
    permission_pages: byEndpoint("access/permissions/page/"),
    permission: (code: string) => byEndpoint(`access/permissions/${code}/`),
    holders: (code: string) =>
      byEndpoint(`access/permissions/${code}/holders/`),
    grant_list: byEndpoint("access/grants/"),
    members: (roleCode: string) =>
      byEndpoint(`access/roles/${roleCode}/members/`),
    member: (roleCode: string, userId: number) =>
      byEndpoint(`access/roles/${roleCode}/members/${userId}/`),
    roles: byEndpoint("access/roles/"),
    role_pages: byEndpoint("access/roles/page/"),
    role: (code: string) => byEndpoint(`access/roles/${code}/`),
    user_permissions: (id: number | string) =>
      byEndpoint(`access/users/${id}/permissions/`),
    grants: (id: number | string) => byEndpoint(`access/users/${id}/grants/`),
    grant: (id: number | string, code: string) =>
      byEndpoint(`access/users/${id}/grants/${code}/`),
  },
  locations: {
    suburbs: byEndpoint("locations/suburbs/"),
  },
  properties: {
    ...propertyApi("properties"),
    owner_options: byEndpoint("properties/owner-options/"),
  },
  landlord_properties: propertyApi("landlord/properties"),
  users: {
    list: byEndpoint("users/"),
    all: byEndpoint("users/all/"),
    detail: (id: number | string) => byEndpoint(`users/${id}/`),
    activate: (id: number | string) => byEndpoint(`users/${id}/activate/`),
    deactivate: (id: number | string) => byEndpoint(`users/${id}/deactivate/`),
    reset_authenticator: (id: number | string) =>
      byEndpoint(`users/${id}/reset-authenticator/`),
    resend_authenticator_notice: (id: number | string) =>
      byEndpoint(`users/${id}/resend-authenticator-notice/`),
  },
  auth: {
    sign_up: byEndpoint("auth/sign-up/"),
    verify_email: byEndpoint("auth/verify-email/"),
    resend_verification: byEndpoint("auth/resend-verification/"),
    sign_in: byEndpoint("auth/sign-in/"),
    forgot_password: byEndpoint("auth/forgot-password/"),
    reset_password: byEndpoint("auth/reset-password/"),
    google: byEndpoint("auth/google/"),
    onboarding: byEndpoint("auth/onboarding/"),
    refresh: byEndpoint("auth/refresh/"),
    sign_out: byEndpoint("auth/sign-out/"),
    me: byEndpoint("auth/me/"),
    profile: byEndpoint("auth/profile/"),
    profile_picture: byEndpoint("auth/profile/picture/"),
    user_picture: (id: number | string) =>
      byEndpoint(`auth/users/${id}/picture/`),
    change_password: byEndpoint("auth/change-password/"),
    mfa_enrol: byEndpoint("auth/mfa/enrol/"),
    mfa_confirm: byEndpoint("auth/mfa/confirm/"),
    mfa_verify: byEndpoint("auth/mfa/verify/"),
  },
};
