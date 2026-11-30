import { ApiKey } from '@/api/api-config';
import { PersistAtom } from '@/api/services/persist/jotai';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useAtomValue } from 'jotai';
import { House } from 'phosphor-react-native';
import { ReactNode, useEffect, useMemo, useState } from 'react';
import { Image, Platform, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

type RemoteImageProp = {
	uri: string | null;
	style?: StyleProp<ViewStyle>;
	label?: string;
	fit?: 'cover' | 'contain';
	/** Sends the signed-in person's token too, for files only signed-in people may open. */
	authorized?: boolean;
	fallback?: ReactNode;
};

/** Photos come from API routes that need the client key; browsers cannot send that on an image tag. */
function useWebBlob(uri: string | null, headers: Record<string, string>) {
	const [blobUri, setBlobUri] = useState<string | null>(null);
	useEffect(() => {
		if (Platform.OS !== 'web' || !uri) return;
		let objectUrl: string | null = null;
		let cancelled = false;
		fetch(uri, { headers })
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
	}, [uri, headers]);
	return blobUri;
}

export default function RemoteImage({
	uri,
	style,
	label,
	fit = 'cover',
	authorized = false,
	fallback
}: Readonly<RemoteImageProp>) {
	const { token } = useAtomValue(PersistAtom);
	const headers = useMemo(
		() => ({
			'X-API-Key': ApiKey,
			...(authorized && token ? { Authorization: `Bearer ${token}` } : {})
		}),
		[authorized, token]
	);
	const { themeStyle, theme } = useThemeStyle(styles);
	const [failed, setFailed] = useState(false);
	const webUri = useWebBlob(uri, headers);
	const webSource = uri ? webUri : null;
	const source =
		Platform.OS === 'web' ? (webSource ? { uri: webSource } : null) : uri ? { uri, headers } : null;

	return (
		<View style={[themeStyle.frame, style]}>
			{source && !failed ? (
				<Image
					accessibilityLabel={label}
					accessible={Boolean(label)}
					source={source}
					resizeMode={fit}
					onError={() => setFailed(true)}
					style={StyleSheet.absoluteFill}
				/>
			) : (
				(fallback ?? <House size={32} color={theme.colors.TextTertiary} />)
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
