import BrandMark from '@/components/common/brand-mark';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import Constants from 'expo-constants';
import { FileTextIcon, ShieldCheckIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

const openLegal = (doc: 'terms' | 'privacy') =>
	NavigationHelper.push({ pathname: ScreenRoutes.Main.legal_screen, params: { doc } });

export default function AboutScreen() {
	const { themeStyle } = useThemeStyle(styles);

	return (
		<Container edges={['bottom']}>
			<View style={themeStyle.brand}>
				<BrandMark height={44} />
				<Text
					style={themeStyle.version}
				>{`Version ${Constants.expoConfig?.version ?? '1.0.0'}`}</Text>
				<Text style={themeStyle.about}>
					RentTrace keeps one dated record of a rental that landlords and tenants can both see: the
					tenancy, rent and bond changes, repairs, papers and the condition of the home.
				</Text>
			</View>
			<ListGroup title="Legal">
				<ListRow
					icon={FileTextIcon}
					title="Terms and conditions"
					onPress={() => openLegal('terms')}
				/>
				<ListRow
					icon={ShieldCheckIcon}
					title="Privacy policy"
					onPress={() => openLegal('privacy')}
				/>
			</ListGroup>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		brand: { gap: 10 },
		version: { ...Type.footnote, color: color.TextSecondary },
		about: { ...Type.body, color: color.TextSecondary }
	});
