import useTheme from '@/core/theme/theme-context';
import { Image } from 'react-native';

const WORDMARK_RATIO = 512 / 136;
const DEFAULT_HEIGHT = 40;
export default function BrandMark({ height = DEFAULT_HEIGHT }: Readonly<{ height?: number }>) {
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
			style={{ width: height * WORDMARK_RATIO, height, alignSelf: 'flex-start' }}
		/>
	);
}
