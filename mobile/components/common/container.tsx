import { Space, TabBarGap, TabBarHeight } from '@/constants/dimension';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ms } from 'react-native-size-matters';

type ContainerProp = {
	children: ReactNode;
	onRefresh?: () => void;
	refreshing?: boolean;
	footer?: ReactNode;
	edges?: ('top' | 'bottom')[];
	/** Leaves room at the bottom for the floating tab bar. */
	underTabBar?: boolean;
};

export default function Container({
	children,
	onRefresh,
	refreshing = false,
	footer,
	edges = [],
	underTabBar = false
}: Readonly<ContainerProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { bottom } = useSafeAreaInsets();
	const tabBarSpace = TabBarHeight + TabBarGap + bottom + 24;

	return (
		<SafeAreaView style={themeStyle.screen} edges={edges}>
			<ScrollView
				contentContainerStyle={[themeStyle.content, underTabBar && { paddingBottom: tabBarSpace }]}
				keyboardShouldPersistTaps="handled"
				showsVerticalScrollIndicator={false}
				refreshControl={
					onRefresh ? (
						<RefreshControl
							refreshing={refreshing}
							onRefresh={onRefresh}
							tintColor={theme.colors.Primary}
						/>
					) : undefined
				}
			>
				{children}
			</ScrollView>
			{footer ? <View style={themeStyle.footer}>{footer}</View> : null}
		</SafeAreaView>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		screen: { flex: 1, backgroundColor: color.Background },
		content: {
			width: '100%',
			maxWidth: 560,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			paddingTop: ms(12),
			paddingBottom: ms(32),
			gap: Space.section
		},
		footer: {
			width: '100%',
			maxWidth: 560,
			alignSelf: 'center',
			paddingHorizontal: Space.screen,
			paddingTop: ms(12),
			paddingBottom: ms(12),
			backgroundColor: color.Background,
			borderTopWidth: 1,
			borderTopColor: color.Border
		}
	});
