import { User } from '@/@types/auth/type';
import { EndPoints } from '@/api/api-config';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { StyleSheet, Text } from 'react-native';

import RemoteImage from './remote-image';

type AvatarProp = { profile: User | null; size?: number };

export default function Avatar({ profile, size = 64 }: Readonly<AvatarProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const initials =
		`${profile?.first_name?.[0] ?? ''}${profile?.last_name?.[0] ?? ''}`.toUpperCase();
	const uri =
		profile?.picture_id != null ? EndPoints.user_picture(profile.id, profile.picture_id) : null;

	return (
		<RemoteImage
			key={uri ?? 'none'}
			uri={uri}
			authorized
			label="Profile picture"
			style={[themeStyle.frame, { width: size, height: size, borderRadius: size / 2 }]}
			fallback={<Text style={[themeStyle.initials, { fontSize: size * 0.34 }]}>{initials}</Text>}
		/>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		frame: { backgroundColor: color.PrimarySoft },
		initials: { ...Type.title, color: color.Primary }
	});
