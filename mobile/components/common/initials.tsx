import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text, View } from 'react-native';

/** A round badge with a person's initials, for when they have no photo. */
export default function Initials({
	first,
	last,
	size = 44
}: Readonly<{ first: string; last: string; size?: number }>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={[themeStyle.circle, { width: size, height: size, borderRadius: size / 2 }]}>
			<Text style={[themeStyle.text, { fontSize: size * 0.36 }]}>
				{`${first.charAt(0)}${last.charAt(0)}`.toUpperCase()}
			</Text>
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		circle: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.PrimarySoft },
		text: { ...Type.bodyStrong, color: color.Primary }
	});
