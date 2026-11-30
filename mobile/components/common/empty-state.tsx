import Button from '@/components/button/button';
import { Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Icon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

import IconTile from './icon-tile';

type EmptyStateProp = {
	title: string;
	message?: string;
	icon?: Icon;
	actionLabel?: string;
	onAction?: () => void | Promise<unknown>;
};

export default function EmptyState({
	title,
	message,
	icon,
	actionLabel,
	onAction
}: Readonly<EmptyStateProp>) {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.box}>
			{icon ? <IconTile icon={icon} size={56} /> : null}
			<Text style={themeStyle.title}>{title}</Text>
			{message ? <Text style={themeStyle.message}>{message}</Text> : null}
			{actionLabel && onAction ? (
				<Button
					label={actionLabel}
					variant="tonal"
					onPress={onAction}
					buttonStyle={themeStyle.button}
				/>
			) : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		box: {
			alignItems: 'center',
			gap: 8,
			padding: 24,
			backgroundColor: color.Surface,
			borderRadius: Radius.card,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border
		},
		title: { ...Type.headline, color: color.Text, textAlign: 'center', marginTop: 4 },
		message: { ...Type.callout, color: color.TextSecondary, textAlign: 'center' },
		button: { alignSelf: 'stretch', marginTop: 8 }
	});
