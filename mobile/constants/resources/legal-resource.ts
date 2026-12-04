export type LegalDocKey = 'terms' | 'privacy';

type LegalSection = { heading: string; body: string };
type LegalDoc = { title: string; updated: string; sections: LegalSection[] };

export const LegalDocs: Record<LegalDocKey, LegalDoc> = {
	terms: {
		title: 'Terms and conditions',
		updated: '1 December 2026',
		sections: [
			{
				heading: 'What RentTrace is',
				body: 'RentTrace keeps a shared, dated record of a rental between a landlord and their tenants: the tenancy, rent and bond changes, repairs, papers and the condition of the home.'
			},
			{
				heading: 'Your account',
				body: 'You sign up as a tenant or a landlord and keep your sign-in details to yourself. You are responsible for what is done with your account. Tell us if you think someone else has used it.'
			},
			{
				heading: 'What you add',
				body: 'Keep what you add accurate and about the rental. Do not upload anything unlawful or anything that belongs to someone else. Records are kept so both sides can see what happened and when, so changes are added as new entries rather than erased.'
			},
			{
				heading: 'Browsing rentals',
				body: 'Anyone can browse published rentals. Contacting a landlord needs an account, and a landlord decides whether to accept a request.'
			},
			{
				heading: 'Not legal advice',
				body: 'RentTrace is a record-keeping tool. It does not give legal advice and does not replace your tenancy agreement or tenancy law.'
			},
			{
				heading: 'Changes and questions',
				body: 'We may update these terms as the app grows. The date above shows the latest version.'
			}
		]
	},
	privacy: {
		title: 'Privacy policy',
		updated: '1 December 2026',
		sections: [
			{
				heading: 'What we hold',
				body: 'Your name, email address and phone number, the role you chose, and the rental records you and the other people on your tenancy add: papers, photos, repairs, notes and messages.'
			},
			{
				heading: 'Who sees it',
				body: 'The landlord and tenants on a tenancy see its records. Published rental listings are public. Administrators can see records when they review a case or help with a problem.'
			},
			{
				heading: 'How we use it',
				body: 'To run your account, show the records to the right people, send emails and notifications about your tenancy, and keep the service safe.'
			},
			{
				heading: 'Keeping it safe',
				body: 'Passwords are stored as hashes, files are kept in private storage and the app only shows you what your role allows.'
			},
			{
				heading: 'Your choices',
				body: 'You can update your name and phone in Your details and turn notifications off in Settings. To ask about your data, contact us at the address in About.'
			}
		]
	}
};
