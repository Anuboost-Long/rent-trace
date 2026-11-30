import { handleMarkNotificationRead } from '@/api/services/notification/action';
import { PersistAtom } from '@/api/services/persist/jotai';
import { handleSelectTenancy } from '@/api/services/tenancy/action';
import NotificationRow from '@/components/app/notification-row';
import TenancyCard from '@/components/app/tenancy-card';
import TenancySkeleton from '@/components/app/tenancy-skeleton';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ErrorBanner from '@/components/common/error-banner';
import ListGroup from '@/components/common/list-group';
import SectionTitle from '@/components/common/section-title';
import TabHeader from '@/components/header/tab-header';
import { Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ScreenRoutes } from '@/constants/screen';
import { ThemeColors } from '@/core/theme/theme-types';
import useAppData from '@/hooks/useAppData';
import useThemeStyle from '@/hooks/useThemeStyle';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

export default function HomeScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { profile } = useAtomValue(PersistAtom);
	const { tenancy, notification, refresh, refreshing } = useAppData();
	const selected = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const unread = notification.items.filter((item) => item.read_at === null);
	const recent = notification.items.filter((item) => item.read_at !== null).slice(0, 4);
	const firstLoad = tenancy.loading && tenancy.list.length === 0;

	return (
		<Container onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			<TabHeader
				eyebrow={TimeHelper.formatDayLong()}
				title={`${TimeHelper.greeting()}, ${profile?.first_name ?? ''}`.trim()}
			/>

			{tenancy.error ? <ErrorBanner title={tenancy.error} onRetry={refresh} /> : null}

			{firstLoad ? <TenancySkeleton /> : null}

			{!firstLoad && !selected && !tenancy.error ? (
				<EmptyState
					title="No tenancy yet"
					message="When a landlord invites you to a tenancy, it shows up here."
				/>
			) : null}

			{selected ? (
				<View style={themeStyle.stack}>
					{tenancy.list.length > 1 ? (
						<ScrollView
							horizontal
							showsHorizontalScrollIndicator={false}
							contentContainerStyle={themeStyle.chips}
						>
							{tenancy.list.map((item) => {
								const active = item.id === selected.id;
								return (
									<Pressable
										key={item.id}
										accessibilityRole="button"
										accessibilityState={{ selected: active }}
										onPress={() => handleSelectTenancy(item.id)}
										style={[themeStyle.chip, active && themeStyle.chipActive]}
									>
										<Text style={[themeStyle.chipText, active && themeStyle.chipTextActive]}>
											{item.unit.name}
										</Text>
									</Pressable>
								);
							})}
						</ScrollView>
					) : null}
					<TenancyCard
						tenancy={selected}
						onPress={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.tenancy_screen })}
					/>
				</View>
			) : null}

			<View>
				<SectionTitle
					title="New for you"
					actionLabel={unread.length > 0 ? 'See all' : undefined}
					onAction={() => NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.alerts_screen })}
				/>
				{unread.length === 0 ? (
					<EmptyState
						title="You're up to date"
						message="New updates from your landlord will appear here."
					/>
				) : (
					<ListGroup>
						{unread.slice(0, 3).map((item) => (
							<NotificationRow
								key={item.id}
								notification={item}
								onPress={() => {
									handleMarkNotificationRead(item.id);
									NavigationHelper.navigate({ pathname: ScreenRoutes.Tab.alerts_screen });
								}}
							/>
						))}
					</ListGroup>
				)}
			</View>

			{recent.length > 0 ? (
				<View>
					<SectionTitle title="Recent activity" />
					<ListGroup>
						{recent.map((item) => (
							<NotificationRow key={item.id} notification={item} />
						))}
					</ListGroup>
				</View>
			) : null}
		</Container>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		stack: { gap: ms(12) },
		chips: { gap: ms(8) },
		chip: {
			minHeight: ms(40),
			justifyContent: 'center',
			paddingHorizontal: ms(14),
			borderRadius: Radius.pill,
			borderWidth: 1,
			borderColor: color.Border,
			backgroundColor: color.Surface
		},
		chipActive: { backgroundColor: color.PrimarySoft, borderColor: color.Primary },
		chipText: { ...font.medium, color: color.TextSecondary, fontSize: ms(14) },
		chipTextActive: { color: color.Primary }
	});
