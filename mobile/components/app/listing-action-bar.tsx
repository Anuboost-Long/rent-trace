import { Dimension, Space } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type ListingActionBarProp = {
	label: string;
	price: string;
	children: ReactNode;
};

/** The bar pinned to the bottom of a listing: the price on the left, the one action on the right. */
export default function ListingActionBar({
	label,
	price,
	children
}: Readonly<ListingActionBarProp>) {
	const { bottom } = useSafeAreaInsets();
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.bar, { paddingBottom: bottom + 12 }]}>
			<View style={themeStyle.inner}>
				<View style={themeStyle.price}>
					<Text style={themeStyle.label}>{label}</Text>
					<Text style={themeStyle.value} numberOfLines={1}>
						{price}
					</Text>
				</View>
				<View style={themeStyle.action}>{children}</View>
			</View>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		bar: {
			backgroundColor: color.Surface,
			borderTopWidth: StyleSheet.hairlineWidth,
			borderTopColor: color.Border,
			paddingTop: 12
		},
		inner: {
			width: '100%',
			maxWidth: Dimension.ContentMaxWidth,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 16
		},
		price: { flexShrink: 1, gap: 2 },
		label: { ...Type.footnote, color: color.TextSecondary },
		value: { ...Type.headline, color: color.Text },
		action: { flex: 1, minWidth: 150 }
	});
