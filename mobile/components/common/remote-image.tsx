import { ApiKey } from '@/api/api-config';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { House } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Image, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type RemoteImageProp = {
	uri: string | null;
	style?: StyleProp<ViewStyle>;
	label?: string;
};

/** Photos come from API routes that need the client key; browsers cannot send that on an image tag. */
function useWebBlob(uri: string | null) {
	const [blobUri, setBlobUri] = useState<string | null>(null);
	useEffect(() => {
		if (Platform.OS !== 'web' || !uri) return;
		let objectUrl: string | null = null;
		let cancelled = false;
		fetch(uri, { headers: { 'X-API-Key': ApiKey } })
			.then((response) => (response.ok ? response.blob() : null))
			.then((blob) => {
				if (!blob || cancelled) return;
				objectUrl = URL.createObjectURL(blob);
				setBlobUri(objectUrl);
			})
			.catch(() => undefined);
		return () => {
			cancelled = true;
			if (objectUrl) URL.revokeObjectURL(objectUrl);
		};
	}, [uri]);
	return blobUri;
}

export default function RemoteImage({ uri, style, label }: Readonly<RemoteImageProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [failed, setFailed] = useState(false);
	const webUri = useWebBlob(uri);
	const source =
		Platform.OS === 'web'
			? webUri
				? { uri: webUri }
				: null
			: uri
				? { uri, headers: { 'X-API-Key': ApiKey } }
				: null;

	return (
		<View style={[themeStyle.frame, style]}>
			{source && !failed ? (
				<Image
					accessibilityLabel={label}
					accessible={Boolean(label)}
					source={source}
					resizeMode="cover"
					onError={() => setFailed(true)}
					style={StyleSheet.absoluteFill}
				/>
			) : (
				<House size={32} color={theme.colors.TextTertiary} />
			)}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		frame: {
			backgroundColor: color.SurfaceMuted,
			alignItems: 'center',
			justifyContent: 'center',
			overflow: 'hidden'
		}
	});
