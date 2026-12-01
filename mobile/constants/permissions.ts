/** The permission codes the server checks, for the controls the app can hide when the person lacks them. */
export const Permission = {
	PropertyCreate: 'properties.create',
	PropertyUpdate: 'properties.update',
	PropertyPublish: 'properties.publish',
	TenancyCreate: 'tenancies.create',
	TenancyUpdate: 'tenancies.update',
	TenancyManageParties: 'tenancies.manage_parties',
	TenancyAcceptInvitation: 'tenancies.accept_invitation',
	TenancyInviteHousemate: 'tenancies.invite_housemate',
	TenancyApproveTerms: 'tenancies.approve_terms',
	ContactSend: 'contact_requests.send',
	ContactRespond: 'contact_requests.respond',
	ConditionSubmitBaseline: 'conditions.submit_baseline',
	ReviewSubmit: 'reviews.submit',
	ReviewDecide: 'reviews.decide',
	ReviewEscalate: 'reviews.escalate',
	ReviewRequestRemoval: 'reviews.request_removal',
	MaintenanceReport: 'maintenance.report',
	MaintenanceConfirmStart: 'maintenance.confirm_start',
	MaintenanceProposeClosure: 'maintenance.propose_closure',
	MaintenanceReviewClosure: 'maintenance.review_closure',
	MaintenanceCloseVacant: 'maintenance.close_vacant',
	DocumentPublish: 'documents.publish',
	DocumentUpload: 'documents.upload',
	DocumentConfirm: 'documents.confirm',
	ProviderManage: 'providers.manage'
} as const;

export type PermissionCode = (typeof Permission)[keyof typeof Permission];

/** Until the list has loaded (just after signing in) nothing is hidden. The server still refuses what is not allowed. */
export const hasPermission = (granted: string[] | undefined, code: PermissionCode) =>
	granted === undefined || granted.includes(code);
