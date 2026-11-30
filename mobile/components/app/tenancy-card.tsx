import { MyTenancy } from '@/@types/tenancy/type';
import Card from '@/components/common/card';
import StatusPill from '@/components/common/status-pill';
import {
	TenancyStatusLabel,
	TenancyStatusTone,
	formatMoney,
	formatRent
} from '@/constants/resources/tenancy-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { StyleSheet, Text, View } from 'react-native';

type TenancyCardProp = { tenancy: MyTenancy; onPress?: () => void };

const placeName = (tenancy: MyTenancy) => tenancy.property.name ?? tenancy.property.address_line_1;

export default function TenancyCard({ tenancy, onPress }: Readonly<TenancyCardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const { current, total } = TimeHelper.monthsBetween(tenancy.start_date, tenancy.end_date);
	const fraction = TimeHelper.progress(tenancy.start_date, tenancy.end_date);
	const month = total ? `Month ${Math.min(current, total)} of ${total}` : null;

	return (
		<Card padded={false} onPress={onPress} accessibilityLabel={`Tenancy at ${placeName(tenancy)}`}>
			<View style={themeStyle.home}>
				<View style={themeStyle.meta}>
					<StatusPill
						label={TenancyStatusLabel[tenancy.status]}
						tone={TenancyStatusTone[tenancy.status]}
					/>
					{tenancy.is_current && month ? <Text style={themeStyle.month}>{month}</Text> : null}
				</View>
				<Text style={themeStyle.name}>{placeName(tenancy)}</Text>
				<Text
					style={themeStyle.address}
				>{`${tenancy.unit.name} · ${tenancy.property.suburb} ${tenancy.property.state} ${tenancy.property.postcode}`}</Text>
			</View>

			<View style={themeStyle.financials}>
				<View style={themeStyle.rent}>
					<Text style={themeStyle.label}>RENT</Text>
					<Text style={themeStyle.rentValue}>
						{formatRent(tenancy.rent_amount, tenancy.rent_frequency)}
					</Text>
				</View>
				<View style={themeStyle.bond}>
					<Text style={themeStyle.label}>BOND</Text>
					<Text style={themeStyle.bondValue}>{formatMoney(tenancy.bond_amount)}</Text>
				</View>
			</View>

			<View style={themeStyle.term}>
				{tenancy.end_date ? (
					<>
						<View
							accessibilityRole="progressbar"
							accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
							style={themeStyle.track}
						>
							<View style={[themeStyle.fill, { width: `${fraction * 100}%` }]} />
						</View>
						<View style={themeStyle.dates}>
							<Text style={themeStyle.date}>{TimeHelper.formatDate(tenancy.start_date)}</Text>
							<Text style={themeStyle.date}>{TimeHelper.formatDate(tenancy.end_date)}</Text>
						</View>
					</>
				) : (
					<Text style={themeStyle.date}>{`From ${TimeHelper.formatDate(tenancy.start_date)}`}</Text>
				)}
			</View>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		home: { padding: 18, gap: 4 },
		meta: {
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between',
			marginBottom: 6
		},
		month: { ...Type.footnote, color: color.TextSecondary },
		name: { ...Type.title, color: color.Text },
		address: { ...Type.callout, color: color.TextSecondary },
		financials: {
			flexDirection: 'row',
			paddingHorizontal: 18,
			paddingVertical: 14,
			backgroundColor: color.SurfaceMuted,
			borderTopWidth: StyleSheet.hairlineWidth,
			borderBottomWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		rent: { flex: 1, gap: 3 },
		bond: {
			flex: 1,
			gap: 3,
			paddingLeft: 16,
			borderLeftWidth: StyleSheet.hairlineWidth,
			borderLeftColor: color.Border
		},
		label: { ...Type.caption, color: color.TextTertiary, fontWeight: '600', letterSpacing: 0.8 },
		rentValue: { ...Type.headline, color: color.Primary },
		bondValue: { ...Type.bodyStrong, color: color.Text },
		term: { paddingHorizontal: 18, paddingVertical: 14, gap: 8 },
		track: { height: 5, borderRadius: 3, backgroundColor: color.SurfaceMuted, overflow: 'hidden' },
		fill: { height: '100%', backgroundColor: color.Primary },
		dates: { flexDirection: 'row', justifyContent: 'space-between' },
		date: { ...Type.footnote, color: color.TextSecondary }
	});
