import { TermChange } from '@/@types/tenancy/type';
import { isException } from '@/api/api-helper';
import { handleAnswerTermChange } from '@/api/services/tenancy/extra-action';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import { Confirm } from '@/components/common/confirm';
import { Permission } from '@/constants/permissions';
import { changedTerms } from '@/constants/resources/tenancy-detail-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type TermChangePanelProp = { tenancyId: number; change: TermChange };

const confirmFirst = (
	title: string,
	message: string,
	confirmLabel: string,
	onConfirm: () => void
) => Confirm.show({ title, message, confirmLabel, onConfirm });

export default function TermChangePanel({ tenancyId, change }: Readonly<TermChangePanelProp>) {
	const mayAnswer = usePermission().can(Permission.TenancyApproveTerms);
	const { themeStyle } = useThemeStyle(styles);
	const [error, setError] = useState('');
	const expired = change.status === 'EXPIRED';
	const answered = change.my_decision;

	const answer = async (choice: 'approve' | 'decline') => {
		setError('');
		const result = await handleAnswerTermChange(tenancyId, change.id, choice);
		if (result && isException(result)) setError(ErrorMessage(result).title);
	};

	return (
		<Card>
			<Text accessibilityRole="header" style={themeStyle.title}>
				{expired ? 'A proposed change expired' : 'Your landlord proposed a change'}
			</Text>
			<Text style={themeStyle.note}>
				{expired
					? 'Nobody answered in time, so nothing changed. Your landlord can send it again.'
					: `Every tenant has to approve. It expires on ${TimeHelper.formatDate(change.expires_at)}.`}
			</Text>
			{changedTerms(change).map((row) => (
				<Text key={row.label} style={themeStyle.row}>
					<Text style={themeStyle.muted}>{`${row.label}  `}</Text>
					{row.before}
					<Text style={themeStyle.muted}>{'  to  '}</Text>
					<Text style={themeStyle.strong}>{row.after}</Text>
				</Text>
			))}
			{expired ? null : (
				<View style={themeStyle.approvals}>
					{change.approvals.map((person) => (
						<Text key={person.name} style={themeStyle.note}>
							{`${person.name}: ${person.decision === 'APPROVED' ? 'Approved' : person.decision === 'DECLINED' ? 'Declined' : 'Waiting'}`}
						</Text>
					))}
				</View>
			)}
			{error ? <Banner title={error} /> : null}
			{expired ? null : answered ? (
				<Text style={themeStyle.note}>
					{answered === 'APPROVED' ? 'You approved this change.' : 'You declined this change.'}
				</Text>
			) : !mayAnswer ? null : (
				<View style={themeStyle.actions}>
					<Button
						label="Approve change"
						onPress={() =>
							confirmFirst(
								'Approve this change?',
								"It applies once every tenant has approved. You can't change your answer afterwards.",
								'Approve change',
								() => void answer('approve')
							)
						}
					/>
					<Button
						label="Decline change"
						variant="quiet"
						onPress={() =>
							confirmFirst(
								'Decline this change?',
								'Nothing changes and your landlord is told. They can send a new proposal.',
								'Decline change',
								() => void answer('decline')
							)
						}
					/>
				</View>
			)}
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		row: { ...Type.body, color: color.Text },
		muted: { color: color.TextSecondary },
		strong: { ...Type.bodyStrong },
		approvals: { gap: 2 },
		actions: { gap: 8 }
	});
