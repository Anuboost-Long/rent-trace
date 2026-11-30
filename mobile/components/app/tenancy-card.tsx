import { MyTenancy } from '@/@types/tenancy/type';
import Card from '@/components/common/card';
import StatusPill from '@/components/common/status-pill';
import { Font } from '@/constants/font';
import {
	TenancyStatusLabel,
	TenancyStatusTone,
	formatMoney,
	formatRent
} from '@/constants/resources/tenancy-resource';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type TenancyCardProp = {
	tenancy: MyTenancy;
	onPress?: () => void;
};

const placeName = (tenancy: MyTenancy) => tenancy.property.name ?? tenancy.property.address_line_1;

const Fact = ({ label, value }: Readonly<{ label: string; value: string }>) => {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.fact}>
			<Text style={themeStyle.factLabel}>{label}</Text>
			<Text style={themeStyle.factValue}>{value}</Text>
		</View>
	);
};

export default function TenancyCard({ tenancy, onPress }: Readonly<TenancyCardProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const { current, total } = TimeHelper.monthsBetween(tenancy.start_date, tenancy.end_date);
	const fraction = TimeHelper.progress(tenancy.start_date, tenancy.end_date);

	return (
		<Card onPress={onPress} accessibilityLabel={`Open tenancy at ${placeName(tenancy)}`}>
			<View style={themeStyle.top}>
				<StatusPill
					label={TenancyStatusLabel[tenancy.status]}
					tone={TenancyStatusTone[tenancy.status]}
				/>
				{tenancy.is_current && total ? (
					<Text style={themeStyle.month}>{`Month ${Math.min(current, total)} of ${total}`}</Text>
				) : null}
			</View>
			<View style={themeStyle.place}>
				<Text style={themeStyle.name}>{placeName(tenancy)}</Text>
				<Text style={themeStyle.address}>
					{`${tenancy.unit.name}, ${tenancy.property.suburb} ${tenancy.property.state} ${tenancy.property.postcode}`}
				</Text>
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

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
		month: { ...font.regular, color: color.TextSecondary, fontSize: ms(13) },
		place: { gap: ms(2) },
		name: { ...font.bold, color: color.Text, fontSize: ms(20), lineHeight: ms(26) },
		address: { ...font.regular, color: color.TextSecondary, fontSize: ms(14), lineHeight: ms(20) },
		track: {
			height: ms(4),
			borderRadius: 2,
			backgroundColor: color.SurfaceMuted,
			overflow: 'hidden'
		},
		fill: { height: '100%', backgroundColor: color.Primary },
		dates: { flexDirection: 'row', justifyContent: 'space-between', marginTop: ms(6) },
		date: { ...font.regular, color: color.TextSecondary, fontSize: ms(13) },
		facts: {
			flexDirection: 'row',
			gap: ms(16),
			paddingTop: ms(12),
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border
		},
		fact: { flex: 1, gap: ms(2) },
		factLabel: { ...font.regular, color: color.TextSecondary, fontSize: ms(13) },
		factValue: { ...font.semibold, color: color.Text, fontSize: ms(15) }
	});
