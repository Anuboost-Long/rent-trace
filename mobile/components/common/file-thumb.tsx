import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { FilePdfIcon, FileTextIcon } from 'phosphor-react-native';
import { Image, StyleSheet, View } from 'react-native';

import RemoteImage from './remote-image';

type FileThumbProp = {
	mimeType: string;
	/** A local file shown straight from the phone. */
	localUri?: string;
	/** A file on the server, fetched with the person's token. */
	remoteUrl?: string;
	size?: number;
};

/** Images show a small preview; every other file shows a file icon. */
export default function FileThumb({
	mimeType,
	localUri,
	remoteUrl,
	size = 52
}: Readonly<FileThumbProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const frame = [themeStyle.frame, { width: size, height: size }];

	if (mimeType.startsWith('image/') && localUri) {
		return <Image source={{ uri: localUri }} accessibilityIgnoresInvertColors style={frame} />;
	}
	if (mimeType.startsWith('image/') && remoteUrl) {
		return <RemoteImage uri={remoteUrl} authorized style={frame} />;
	}
	const Glyph = mimeType === 'application/pdf' ? FilePdfIcon : FileTextIcon;
	return (
		<View style={[frame, themeStyle.icon]}>
			<Glyph size={size * 0.5} color={theme.colors.Primary} />
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		frame: {
			borderRadius: 12,
			overflow: 'hidden',
			backgroundColor: color.SurfaceMuted
		},
		icon: {
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.PrimarySoft
		}
	});
