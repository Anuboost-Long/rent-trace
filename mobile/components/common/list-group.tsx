import { Radius } from '@/constants/dimension';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Children, Fragment, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export default function ListGroup({ children }: Readonly<{ children: ReactNode }>) {
	const { themeStyle } = useThemeStyle(styles);
	const rows = Children.toArray(children);
	return (
		<View style={themeStyle.group}>
			{rows.map((row, index) => (
				<Fragment key={index}>
					{index > 0 ? <View style={themeStyle.divider} /> : null}
					{row}
				</Fragment>
			))}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		group: {
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: 1,
			borderColor: color.Border,
			overflow: 'hidden'
		},
		divider: { height: StyleSheet.hairlineWidth, backgroundColor: color.Border, marginLeft: 16 }
	});
