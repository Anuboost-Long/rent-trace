import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Children, Fragment, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type ListGroupProp = {
	children: ReactNode;
	title?: string;
	footer?: string;
};

/** Inset grouped list: one rounded surface, hairline dividers between rows. */
export default function ListGroup({ children, title, footer }: Readonly<ListGroupProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const rows = Children.toArray(children);
	return (
		<View>
			{title ? (
				<Text accessibilityRole="header" style={themeStyle.title}>
					{title}
				</Text>
			) : null}
			<View style={themeStyle.group}>
				{rows.map((row, index) => (
					<Fragment key={index}>
						{index > 0 ? <View style={themeStyle.divider} /> : null}
						{row}
					</Fragment>
				))}
			</View>
			{footer ? <Text style={themeStyle.footer}>{footer}</Text> : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		title: { ...Type.headline, color: color.Text, marginBottom: 10 },
		group: {
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		divider: { height: StyleSheet.hairlineWidth, backgroundColor: color.Border, marginLeft: 16 },
		footer: { ...Type.footnote, color: color.TextSecondary, marginTop: 8, marginHorizontal: 4 }
	});
