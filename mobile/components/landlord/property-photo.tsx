import { PropertyFile } from '@/@types/landlord/type';
import { propertyFileUrl } from '@/api/services/landlord/property-action';
import RemoteImage from '@/components/common/remote-image';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { LinearGradient } from 'expo-linear-gradient';
import { HouseLineIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

type PropertyPhotoProp = {
	propertyId: number;
	file: PropertyFile | null | undefined;
	label: string;
	/** Darkens the lower part so white text on top stays readable. */
	shade?: number;
};

/** Fills its parent with the property's photo, or a soft placeholder when there is none. */
export default function PropertyPhoto({
	propertyId,
	file,
	label,
	shade = 110
}: Readonly<PropertyPhotoProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	return (
		<>
			<RemoteImage
				uri={file ? propertyFileUrl(propertyId, file) : null}
				authorized
				label={label}
				style={StyleSheet.absoluteFill}
				fallback={
					<View style={themeStyle.none}>
						<HouseLineIcon size={44} color={theme.colors.Primary} weight="duotone" />
					</View>
				}
			/>
			<LinearGradient
				colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.7)']}
				style={[themeStyle.shade, { height: shade }]}
				pointerEvents="none"
			/>
		</>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		none: {
			width: '100%',
			height: '100%',
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.PrimarySoft
		},
		shade: { position: 'absolute', left: 0, right: 0, bottom: 0 }
	});
