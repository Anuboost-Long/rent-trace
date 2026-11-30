import useTheme from '@/core/theme/theme-context';
import { Image, StyleSheet } from 'react-native';

const WORDMARK_RATIO = 512 / 136;
const HEIGHT = 40;

export default function BrandMark() {
	const { isDark } = useTheme();
	return (
		<Image
			accessibilityRole="image"
			accessibilityLabel="RentTrace"
			source={
				isDark
					? require('@/assets/images/logo-white.png')
					: require('@/assets/images/logo-light.png')
			}
			resizeMode="contain"
			style={styles.logo}
		/>
	);
}

const styles = StyleSheet.create({
	logo: { width: HEIGHT * WORDMARK_RATIO, height: HEIGHT, alignSelf: 'flex-start', marginLeft: -4 }
});
