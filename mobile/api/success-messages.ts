export type SuccessText = { title: string; message: string };

type Method = 'POST' | 'PATCH' | 'PUT' | 'DELETE';

const ID = '[^/]+';

/** What to tell a person once an action worked. The first matching rule wins; no match stays silent. */
const RULES: [Method, RegExp, string, string][] = [
	['POST', /auth\/resend-verification\/$/, 'Email sent', 'We sent you a new verification email.'],
	[
		'POST',
		/auth\/change-password\/$/,
		'Password changed',
		'Your password was changed successfully.'
	],
	['PATCH', /auth\/profile\/$/, 'Profile updated', 'Your profile was updated successfully.'],
	[
		'POST',
		/auth\/profile\/picture\/$/,
		'Photo updated',
		'Your profile photo was updated successfully.'
	],
	['DELETE', /auth\/profile\/picture\/$/, 'Photo removed', 'Your profile photo was removed.'],

	[
		'POST',
		/tenant\/contact-requests\/$/,
		'Request sent',
		'Your contact request was sent to the landlord.'
	],
	[
		'POST',
		/tenant\/contact-requests\/[^/]+\/cancel\/$/,
		'Request cancelled',
		'Your contact request was cancelled.'
	],
	[
		'POST',
		/tenant\/invitations\/(accept|[^/]+\/accept)\/$/,
		'Invitation accepted',
		'You accepted the invitation.'
	],
	[
		'POST',
		/tenant\/invitations\/(decline|[^/]+\/decline)\/$/,
		'Invitation declined',
		'You declined the invitation.'
	],

	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/invitations/$`),
		'Invitation sent',
		'Your housemate request was sent.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/invitations/${ID}/withdraw/$`),
		'Invitation withdrawn',
		'The invitation was withdrawn.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/changes/${ID}/${ID}/$`),
		'Answer sent',
		'Your answer was sent successfully.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-evidence/$`),
		'Condition reported',
		'Your report was sent to your landlord.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-evidence/${ID}/photos/$`),
		'Photo added',
		'Your photo was added to the report.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-evidence/${ID}/respond/$`),
		'Reply sent',
		'Your reply was sent to your landlord.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-evidence/${ID}/cancel/$`),
		'Report withdrawn',
		'Your report was withdrawn.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-evidence/${ID}/escalate/$`),
		'Sent to an admin',
		'An admin will look at this and decide.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/condition-corrections/$`),
		'Correction requested',
		'Your correction request was sent to an admin.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/removal-requests/$`),
		'Removal requested',
		'Your removal request was sent to an admin.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/(condition-corrections|removal-requests)/${ID}/cancel/$`),
		'Request withdrawn',
		'Your request was withdrawn.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/documents/$`),
		'Paper uploaded',
		'Your paper was uploaded successfully.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/documents/${ID}/versions/$`),
		'New version uploaded',
		'Your new version was uploaded successfully.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/documents/versions/${ID}/confirm/$`),
		'Paper confirmed',
		'You confirmed this paper.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/documents/versions/${ID}/flag/$`),
		'Paper flagged',
		'You flagged this paper and the landlord was told.'
	],
	[
		'POST',
		new RegExp(`tenant/tenancies/${ID}/documents/versions/${ID}/escalate/$`),
		'Sent to an admin',
		'An admin will look at this paper and decide.'
	],

	['POST', /maintenance\/$/, 'Repair reported', 'Your repair was reported to the landlord.'],
	['DELETE', /maintenance\/[^/]+\/$/, 'Repair removed', 'The repair was removed.'],
	['POST', /maintenance\/[^/]+\/photos\/$/, 'Photo added', 'Your photo was added to the repair.'],
	[
		'POST',
		/maintenance\/[^/]+\/closure\/$/,
		'Closure proposed',
		'Your closure proposal was sent for an answer.'
	],
	[
		'POST',
		/maintenance\/[^/]+\/closure\/withdraw\/$/,
		'Closure withdrawn',
		'The closure proposal was withdrawn.'
	],
	[
		'POST',
		/maintenance\/[^/]+\/closure\/[^/]+\/[^/]+\/$/,
		'Answer sent',
		'Your answer was sent successfully.'
	],
	[
		'POST',
		/maintenance\/[^/]+\/[^/]+\/$/,
		'Repair updated',
		'The repair was updated successfully.'
	],

	[
		'POST',
		/landlord\/properties\/$/,
		'Property created',
		'Your property was created successfully.'
	],
	[
		'PATCH',
		/landlord\/properties\/[^/]+\/$/,
		'Property updated',
		'Your property was updated successfully.'
	],
	['DELETE', /landlord\/properties\/[^/]+\/$/, 'Property deleted', 'The property was deleted.'],
	[
		'PATCH',
		/landlord\/properties\/[^/]+\/listing\/$/,
		'Listing updated',
		'Your listing was updated successfully.'
	],
	[
		'POST',
		/landlord\/properties\/[^/]+\/units\/$/,
		'Unit added',
		'The unit was added successfully.'
	],
	[
		'PATCH',
		/landlord\/properties\/[^/]+\/units\/[^/]+\/$/,
		'Unit updated',
		'The unit was updated successfully.'
	],
	[
		'DELETE',
		/landlord\/properties\/[^/]+\/units\/[^/]+\/$/,
		'Unit removed',
		'The unit was removed.'
	],
	[
		'POST',
		/landlord\/properties\/[^/]+\/units\/[^/]+\/occupancy\/$/,
		'Occupancy updated',
		'The unit status was updated successfully.'
	],
	[
		'POST',
		/landlord\/properties\/[^/]+\/(units\/[^/]+\/)?files\/$/,
		'File added',
		'Your file was added successfully.'
	],
	[
		'PATCH',
		/landlord\/properties\/[^/]+\/(units\/[^/]+\/)?files\/[^/]+\/$/,
		'File updated',
		'The file was updated successfully.'
	],
	[
		'DELETE',
		/landlord\/properties\/[^/]+\/(units\/[^/]+\/)?files\/[^/]+\/$/,
		'File removed',
		'The file was removed.'
	],

	['POST', /landlord\/tenancies\/$/, 'Tenancy created', 'Your tenancy was created successfully.'],
	[
		'PATCH',
		/landlord\/tenancies\/[^/]+\/$/,
		'Tenancy updated',
		'The tenancy was updated successfully.'
	],
	[
		'POST',
		/landlord\/tenancies\/[^/]+\/activate\/$/,
		'Tenancy started',
		'The tenancy has started.'
	],
	['POST', /landlord\/tenancies\/[^/]+\/end\/$/, 'Tenancy ended', 'The tenancy has ended.'],
	[
		'POST',
		/landlord\/tenancies\/[^/]+\/cancel\/$/,
		'Tenancy cancelled',
		'The tenancy was cancelled.'
	],
	[
		'POST',
		/landlord\/tenancies\/[^/]+\/invitations\/$/,
		'Invitation sent',
		'Your invitation was sent successfully.'
	],
	[
		'POST',
		/landlord\/tenancies\/[^/]+\/invitations\/[^/]+\/withdraw\/$/,
		'Invitation withdrawn',
		'The invitation was withdrawn.'
	],
	[
		'POST',
		/landlord\/tenancies\/[^/]+\/changes\/[^/]+\/withdraw\/$/,
		'Change withdrawn',
		'The proposed change was withdrawn.'
	],

	[
		'POST',
		/landlord\/providers\/$/,
		'Tradesperson added',
		'The tradesperson was added successfully.'
	],
	[
		'PATCH',
		/landlord\/providers\/[^/]+\/$/,
		'Tradesperson updated',
		'The tradesperson was updated successfully.'
	],
	[
		'DELETE',
		/landlord\/providers\/[^/]+\/$/,
		'Tradesperson removed',
		'The tradesperson was removed.'
	],

	[
		'POST',
		/landlord\/condition-evidence\/[^/]+\/approve\/$/,
		'Report approved',
		"You approved the tenant's report."
	],
	[
		'POST',
		/landlord\/condition-evidence\/[^/]+\/reject\/$/,
		'Report rejected',
		"You rejected the tenant's report."
	],
	[
		'POST',
		/landlord\/condition-evidence\/[^/]+\/request-information\/$/,
		'Question sent',
		'Your question was sent to the tenant.'
	],
	[
		'POST',
		/landlord\/condition-evidence\/[^/]+\/escalate\/$/,
		'Sent to an admin',
		'An admin will look at this and decide.'
	],
	[
		'POST',
		/landlord\/condition-corrections\/$/,
		'Correction requested',
		'Your correction request was sent to an admin.'
	],
	[
		'POST',
		/landlord\/removal-requests\/$/,
		'Removal requested',
		'Your removal request was sent to an admin.'
	],
	[
		'POST',
		/landlord\/(condition-corrections|removal-requests)\/[^/]+\/cancel\/$/,
		'Request withdrawn',
		'Your request was withdrawn.'
	],
	['POST', /landlord\/conditions\/$/, 'Note added', 'Your condition note was added successfully.'],
	[
		'PATCH',
		/landlord\/conditions\/[^/]+\/$/,
		'Note updated',
		'Your condition note was updated successfully.'
	],
	['DELETE', /landlord\/conditions\/[^/]+\/$/, 'Note removed', 'The condition note was removed.'],

	['POST', /landlord\/documents\/$/, 'Paper published', 'Your paper was published successfully.'],
	[
		'POST',
		/landlord\/documents\/[^/]+\/versions\/$/,
		'New version published',
		'Your new version was published successfully.'
	],
	[
		'POST',
		/landlord\/documents\/[^/]+\/versions\/[^/]+\/escalate\/$/,
		'Sent to an admin',
		'An admin will look at this paper and decide.'
	],

	[
		'POST',
		/landlord\/contact-requests\/[^/]+\/accept\/$/,
		'Request accepted',
		'You accepted the contact request.'
	],
	[
		'POST',
		/landlord\/contact-requests\/[^/]+\/decline\/$/,
		'Request declined',
		'You declined the contact request.'
	],
	[
		'POST',
		/landlord\/contact-requests\/[^/]+\/revoke\/$/,
		'Access revoked',
		'The tenant can no longer see your contact details.'
	]
];

export const successTextFor = (method: string, url: string): SuccessText | null => {
	const path = url.split('?')[0];
	const rule = RULES.find(([verb, pattern]) => verb === method && pattern.test(path));
	return rule ? { title: rule[2], message: rule[3] } : null;
};
