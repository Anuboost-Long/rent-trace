import { ContactRequest } from '@/@types/contact/type';
import Touchable from '@/components/button/touchable';
import Card from '@/components/common/card';
import IconTile from '@/components/common/icon-tile';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { EnvelopeSimple, Phone, UserCircle } from 'phosphor-react-native';
import { Linking, StyleSheet, Text, View } from 'react-native';

type ContactCardProp = { landlord: NonNullable<ContactRequest['landlord']> };

/** The landlord's details, shown only after they accepted the request. */
export default function ContactCard({ landlord }: Readonly<ContactCardProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<Card>
			<View style={themeStyle.head}>
				<IconTile icon={UserCircle} />
				<View style={themeStyle.text}>
					<Text style={themeStyle.title}>{landlord.name}</Text>
					<Text style={themeStyle.sub}>Accepted your request</Text>
				</View>
			</View>
			<Touchable
				accessibilityLabel={`Email ${landlord.email}`}
				feedback="row"
				hitSlop={0}
				onPress={() => Linking.openURL(`mailto:${landlord.email}`)}
				style={themeStyle.row}
			>
				<EnvelopeSimple size={20} color={theme.colors.Primary} />
				<Text style={themeStyle.value}>{landlord.email}</Text>
			</Touchable>
			{landlord.phone_number ? (
				<Touchable
					accessibilityLabel={`Call ${landlord.phone_number}`}
					feedback="row"
					hitSlop={0}
					onPress={() => Linking.openURL(`tel:${landlord.phone_number}`)}
					style={themeStyle.row}
				>
					<Phone size={20} color={theme.colors.Primary} />
					<Text style={themeStyle.value}>{landlord.phone_number}</Text>
				</Touchable>
			) : null}
		</Card>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		sub: { ...Type.footnote, color: color.Success },
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 12,
			minHeight: 48,
			borderRadius: 12
		},
		value: { ...Type.body, color: color.Text, flex: 1 }
	});
