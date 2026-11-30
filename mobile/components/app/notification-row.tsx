import { AppNotification } from '@/@types/notification/type';
import { MinTouch } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

type NotificationRowProp = {
	notification: AppNotification;
	onPress?: () => void;
};

export default function NotificationRow({ notification, onPress }: Readonly<NotificationRowProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const unread = notification.read_at === null;

	return (
		<Pressable
			accessibilityRole="button"
			accessibilityLabel={`${unread ? 'Unread. ' : ''}${notification.title}`}
			disabled={!onPress}
			onPress={onPress}
			style={({ pressed }) => [themeStyle.row, pressed && themeStyle.pressed]}
		>
			<View style={themeStyle.marker}>{unread ? <View style={themeStyle.unread} /> : null}</View>
			<View style={themeStyle.text}>
				<Text style={[themeStyle.title, unread && themeStyle.titleUnread]}>
					{notification.title}
				</Text>
				{notification.body ? <Text style={themeStyle.body}>{notification.body}</Text> : null}
				<Text
					style={themeStyle.time}
				>{`${TimeHelper.formatDate(notification.created_at)}, ${TimeHelper.formatTime(notification.created_at)}`}</Text>
			</View>
		</Pressable>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		row: { flexDirection: 'row', gap: ms(10), padding: ms(16), minHeight: MinTouch },
		pressed: { backgroundColor: color.SurfaceMuted },
		marker: { width: ms(10), paddingTop: ms(7), alignItems: 'center' },
		unread: { width: ms(8), height: ms(8), borderRadius: 4, backgroundColor: color.Primary },
		text: { flex: 1, gap: ms(3) },
		title: { ...font.medium, color: color.Text, fontSize: ms(15), lineHeight: ms(21) },
		titleUnread: { ...font.semibold },
		body: { ...font.regular, color: color.TextSecondary, fontSize: ms(14), lineHeight: ms(20) },
		time: { ...font.regular, color: color.TextTertiary, fontSize: ms(12), marginTop: ms(2) }
	});
