import { MaintenanceIssue, MaintenancePriority, MaintenanceStatus } from '@/@types/records/type';
import Touchable from '@/components/button/touchable';
import StatusPill, { PillTone } from '@/components/common/status-pill';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import {
	CaretRightIcon,
	CheckCircleIcon,
	HammerIcon,
	WarningIcon,
	WrenchIcon
} from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

export const ISSUE_STATUS: Record<MaintenanceStatus, { label: string; tone: PillTone }> = {
	REPORTED: { label: 'Reported', tone: 'warning' },
	ACKNOWLEDGED: { label: 'Acknowledged', tone: 'primary' },
	IN_PROGRESS: { label: 'In progress', tone: 'primary' },
	CLOSED: { label: 'Closed', tone: 'success' }
};

const PRIORITY_LABEL: Record<MaintenancePriority, string> = {
	LOW: 'Low priority',
	MEDIUM: 'Medium priority',
	HIGH: 'High priority',
	URGENT: 'Urgent'
};

export default function RepairCard({
	issue,
	onPress
}: Readonly<{ issue: MaintenanceIssue; onPress: () => void }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const closed = issue.status === 'CLOSED';
	const urgent = issue.priority === 'URGENT' || issue.priority === 'HIGH';
	const Glyph = closed
		? CheckCircleIcon
		: urgent
			? WarningIcon
			: issue.status === 'IN_PROGRESS'
				? HammerIcon
				: WrenchIcon;
	const accent = closed
		? theme.colors.Success
		: urgent
			? theme.colors.Danger
			: theme.colors.Primary;
	const soft = closed
		? theme.colors.SuccessSoft
		: urgent
			? theme.colors.DangerSoft
			: theme.colors.PrimarySoft;
	const when =
		closed && issue.closed_at
			? `Closed ${TimeHelper.formatDate(issue.closed_at)}`
			: `Reported ${TimeHelper.formatDate(issue.reported_at)}`;

	return (
		<Touchable
			feedback="scale"
			hitSlop={0}
			accessibilityLabel={`${issue.title}, ${ISSUE_STATUS[issue.status].label}`}
			onPress={onPress}
			style={themeStyle.card}
		>
			<View style={[themeStyle.tile, { backgroundColor: soft }]}>
				<Glyph size={22} color={accent} weight="duotone" />
			</View>
			<View style={themeStyle.text}>
				<Text style={themeStyle.title} numberOfLines={2}>
					{issue.title}
				</Text>
				<Text style={themeStyle.note} numberOfLines={1}>
					{`${issue.unit.name} · ${issue.property.name ?? issue.property.suburb}`}
				</Text>
				<View style={themeStyle.meta}>
					<StatusPill {...ISSUE_STATUS[issue.status]} />
					{urgent && !closed ? (
						<Text style={[themeStyle.priority, { color: accent }]}>
							{PRIORITY_LABEL[issue.priority]}
						</Text>
					) : null}
					<Text style={themeStyle.note} numberOfLines={1}>
						{issue.category ? `${issue.category.name} · ${when}` : when}
					</Text>
				</View>
			</View>
			<CaretRightIcon size={16} color={theme.colors.TextTertiary} />
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		card: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			padding: 14,
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		tile: {
			width: 44,
			height: 44,
			borderRadius: 16,
			alignItems: 'center',
			justifyContent: 'center'
		},
		text: { flex: 1, minWidth: 0, gap: 3 },
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary, flexShrink: 1 },
		meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 2 },
		priority: { ...Type.footnote, fontWeight: '600' }
	});
