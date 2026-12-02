import Touchable from '@/components/button/touchable';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import {
	CameraIcon,
	ChatCircleTextIcon,
	FileTextIcon,
	HouseIcon,
	Icon,
	WrenchIcon
} from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type Tone = 'primary' | 'success' | 'warning' | 'danger';

const CATEGORY_ICON: Record<string, Icon> = {
	MAINTENANCE: WrenchIcon,
	DOCUMENT: FileTextIcon,
	CONTACT: ChatCircleTextIcon,
	CONDITION: CameraIcon,
	REVIEW: CameraIcon,
	DATA: CameraIcon,
	TENANCY: HouseIcon
};

const GOOD = ['APPROVED', 'ACCEPTED', 'CLOSED', 'STARTED', 'APPLIED', 'ANSWERED', 'DECIDED'];
const BAD = ['REJECTED', 'DECLINED', 'CANCELLED', 'REVOKED', 'ENDED'];
const ASKING = ['REQUESTED', 'PROPOSED', 'RECEIVED', 'REPORTED', 'SUBMITTED', 'INFO_REQUESTED'];

const toneFor = (kind: string): Tone => {
	if (BAD.some((word) => kind.endsWith(word))) return 'danger';
	if (GOOD.some((word) => kind.endsWith(word))) return 'success';
	if (ASKING.some((word) => kind.endsWith(word))) return 'warning';
	return 'primary';
};

type NotificationRowProp = {
	kind: string;
	title: string;
	body: string;
	when: string;
	unread: boolean;
	onPress: () => void | Promise<unknown>;
};

export default function NotificationRow({
	kind,
	title,
	body,
	when,
	unread,
	onPress
}: Readonly<NotificationRowProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const Glyph = CATEGORY_ICON[kind.split('_')[0]] ?? HouseIcon;
	const tint = {
		primary: theme.colors.Primary,
		success: theme.colors.Success,
		warning: theme.colors.Warning,
		danger: theme.colors.Danger
	}[toneFor(kind)];
	const soft = {
		primary: theme.colors.PrimarySoft,
		success: theme.colors.SuccessSoft,
		warning: theme.colors.WarningSoft,
		danger: theme.colors.DangerSoft
	}[toneFor(kind)];

	return (
		<Touchable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={`${unread ? 'Unread. ' : ''}${title}. ${when}`}
			style={[themeStyle.row, unread && themeStyle.rowUnread]}
		>
			<View style={[themeStyle.tile, { backgroundColor: soft }]}>
				<Glyph size={22} color={tint} weight={unread ? 'fill' : 'regular'} />
			</View>
			<View style={themeStyle.text}>
				<View style={themeStyle.head}>
					<Text style={[themeStyle.title, unread && themeStyle.titleUnread]} numberOfLines={2}>
						{title}
					</Text>
					<Text style={themeStyle.when}>{when}</Text>
				</View>
				{body ? (
					<Text style={themeStyle.body} numberOfLines={2}>
						{body}
					</Text>
				) : null}
			</View>
			{unread ? <View style={themeStyle.dot} /> : null}
		</Touchable>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'flex-start',
			gap: 12,
			paddingVertical: 14,
			paddingHorizontal: 14
		},
		rowUnread: { backgroundColor: color.PrimarySoft },
		tile: {
			width: 44,
			height: 44,
			borderRadius: 16,
			alignItems: 'center',
			justifyContent: 'center'
		},
		text: { flex: 1, minWidth: 0, gap: 3 },
		head: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
		title: { ...Type.callout, color: color.Text, flex: 1 },
		titleUnread: { fontWeight: '700' },
		when: { ...Type.footnote, color: color.TextSecondary, paddingTop: 2 },
		body: { ...Type.footnote, color: color.TextSecondary },
		dot: {
			width: 9,
			height: 9,
			borderRadius: 5,
			backgroundColor: color.Primary,
			marginTop: 7
		}
	});
