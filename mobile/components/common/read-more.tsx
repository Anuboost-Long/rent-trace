import Touchable from '@/components/button/touchable';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const LONG_TEXT = 220;

/** Long text starts collapsed to five lines with a Read more control; short text shows in full. */
export default function ReadMore({ text }: Readonly<{ text: string }>) {
	const { themeStyle } = useThemeStyle(styles);
	const [open, setOpen] = useState(false);
	const long = text.length > LONG_TEXT;

	return (
		<View style={themeStyle.box}>
			<Text style={themeStyle.text} numberOfLines={long && !open ? 5 : undefined}>
				{text}
			</Text>
			{long ? (
				<Touchable
					accessibilityLabel={open ? 'Show less' : 'Read more'}
					onPress={() => setOpen((value) => !value)}
					style={themeStyle.toggle}
				>
					<Text style={themeStyle.toggleLabel}>{open ? 'Show less' : 'Read more'}</Text>
				</Touchable>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		box: { gap: 4 },
		text: { ...Type.body, color: color.Text },
		toggle: { alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' },
		toggleLabel: { ...Type.callout, fontWeight: '600', color: color.Primary }
	});
