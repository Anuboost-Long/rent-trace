import Container from '@/components/common/container';
import { LegalDocKey, LegalDocs } from '@/constants/resources/legal-resource';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function LegalScreen() {
	const { doc } = useLocalSearchParams<{ doc: LegalDocKey }>();
	const { themeStyle } = useThemeStyle(styles);
	const content = LegalDocs[doc] ?? LegalDocs.terms;

	return (
		<Container edges={['bottom']}>
			<View style={themeStyle.intro}>
				<Text accessibilityRole="header" style={themeStyle.title}>
					{content.title}
				</Text>
				<Text style={themeStyle.updated}>{`Last updated ${content.updated}`}</Text>
			</View>
			{content.sections.map((section) => (
				<View key={section.heading} style={themeStyle.section}>
					<Text accessibilityRole="header" style={themeStyle.heading}>
						{section.heading}
					</Text>
					<Text style={themeStyle.body}>{section.body}</Text>
				</View>
			))}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		intro: { gap: 4 },
		title: { ...Type.largeTitle, color: color.Text },
		updated: { ...Type.footnote, color: color.TextSecondary },
		section: { gap: 6 },
		heading: { ...Type.headline, color: color.Text },
		body: { ...Type.body, color: color.TextSecondary }
	});
