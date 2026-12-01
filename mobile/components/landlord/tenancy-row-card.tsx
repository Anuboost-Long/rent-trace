import { LandlordTenancySummary } from '@/@types/landlord/type';
import Card from '@/components/common/card';
import IconTile from '@/components/common/icon-tile';
import StatusPill from '@/components/common/status-pill';
import { TenancyStatusLabel, TenancyStatusTone } from '@/constants/resources/tenancy-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { KeyIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

export default function TenancyRowCard({
	tenancy,
	onPress
}: Readonly<{ tenancy: LandlordTenancySummary; onPress: () => void }>) {
	const { themeStyle } = useThemeStyle(styles);
	const readyToStart = tenancy.status === 'DRAFT' && tenancy.tenant_count > 0;
	return (
		<Card onPress={onPress} accessibilityLabel={`Tenancy ${tenancy.reference_no}`}>
			<View style={themeStyle.head}>
				<IconTile icon={KeyIcon} size={44} />
				<View style={themeStyle.text}>
					<Text style={themeStyle.title} numberOfLines={1}>
						{`${tenancy.property.name ?? tenancy.property.suburb}, ${tenancy.unit.name}`}
					</Text>
					<Text style={themeStyle.note}>
						{tenancy.end_date
							? `${TimeHelper.formatDate(tenancy.start_date)} to ${TimeHelper.formatDate(tenancy.end_date)}`
							: `From ${TimeHelper.formatDate(tenancy.start_date)}`}
					</Text>
				</View>
				<StatusPill
					label={readyToStart ? 'Ready to start' : TenancyStatusLabel[tenancy.status]}
					tone={readyToStart ? 'success' : TenancyStatusTone[tenancy.status]}
				/>
			</View>
			<View style={themeStyle.pills}>
				<StatusPill
					label={`${tenancy.tenant_count} tenant${tenancy.tenant_count === 1 ? '' : 's'}`}
					tone="primary"
				/>
				{tenancy.pending_invitations > 0 ? (
					<StatusPill
						label={`${tenancy.pending_invitations} invitation${tenancy.pending_invitations === 1 ? '' : 's'} waiting`}
						tone="warning"
					/>
				) : null}
				<StatusPill label={tenancy.reference_no} />
			</View>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }
	});
