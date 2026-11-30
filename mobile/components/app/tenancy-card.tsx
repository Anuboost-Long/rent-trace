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

function Fact({ label, value }: Readonly<{ label: string; value: string }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.fact}>
			<Text style={themeStyle.factLabel}>{label}</Text>
			<Text style={themeStyle.factValue}>{value}</Text>
		</View>
	);
}

export default function TenancyCard({ tenancy, onPress }: Readonly<TenancyCardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const { current, total } = TimeHelper.monthsBetween(tenancy.start_date, tenancy.end_date);
	const fraction = TimeHelper.progress(tenancy.start_date, tenancy.end_date);

	return (
		<Card onPress={onPress} accessibilityLabel={`Tenancy at ${placeName(tenancy)}`}>
			<View style={themeStyle.top}>
				<StatusPill
					label={TenancyStatusLabel[tenancy.status]}
					tone={TenancyStatusTone[tenancy.status]}
				/>
				{tenancy.is_current && total ? (
					<Text style={themeStyle.month}>{`Month ${Math.min(current, total)} of ${total}`}</Text>
				) : null}
			</View>
			<View>
				<Text style={themeStyle.name}>{placeName(tenancy)}</Text>
				<Text
					style={themeStyle.address}
				>{`${tenancy.unit.name}, ${tenancy.property.suburb} ${tenancy.property.state} ${tenancy.property.postcode}`}</Text>
			</View>
			{tenancy.end_date ? (
				<View>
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
				</View>
			) : (
				<Text style={themeStyle.date}>{`From ${TimeHelper.formatDate(tenancy.start_date)}`}</Text>
			)}
			<View style={themeStyle.facts}>
				<Fact label="Rent" value={formatRent(tenancy.rent_amount, tenancy.rent_frequency)} />
				<Fact label="Bond" value={formatMoney(tenancy.bond_amount)} />
			</View>
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
		month: { ...Type.footnote, color: color.TextSecondary },
		name: { ...Type.title, color: color.Text },
		address: { ...Type.callout, color: color.TextSecondary, marginTop: 2 },
		track: { height: 6, borderRadius: 3, backgroundColor: color.SurfaceMuted, overflow: 'hidden' },
		fill: { height: '100%', backgroundColor: color.Primary },
		dates: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
		date: { ...Type.footnote, color: color.TextSecondary },
		facts: {
			flexDirection: 'row',
			gap: 16,
			paddingTop: 12,
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border
		},
		fact: { flex: 1, gap: 2 },
		factLabel: { ...Type.footnote, color: color.TextSecondary },
		factValue: { ...Type.bodyStrong, color: color.Text }
	});
