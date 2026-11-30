import TenancyCard from '@/components/app/tenancy-card';
import TenancySkeleton from '@/components/app/tenancy-skeleton';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import ErrorBanner from '@/components/common/error-banner';
import ListGroup from '@/components/common/list-group';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import TabHeader from '@/components/header/tab-header';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useAppData from '@/hooks/useAppData';
import useThemeStyle from '@/hooks/useThemeStyle';
import { TimeHelper } from '@/utils/time-helper';
import { StyleSheet, Text, View } from 'react-native';
import { ms } from 'react-native-size-matters';

const Row = ({
	title,
	detail,
	pill
}: Readonly<{ title: string; detail?: string; pill?: string }>) => {
	const { themeStyle } = useThemeStyle(styles);
	return (
		<View style={themeStyle.row}>
			<View style={themeStyle.rowText}>
				<Text style={themeStyle.rowTitle}>{title}</Text>
				{detail ? <Text style={themeStyle.rowDetail}>{detail}</Text> : null}
			</View>
			{pill ? <StatusPill label={pill} tone="primary" /> : null}
		</View>
	);
};

export default function TenancyScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { tenancy, refresh, refreshing } = useAppData();
	const selected = tenancy.list.find((item) => item.id === tenancy.selected_id);
	const detail = tenancy.detail?.id === selected?.id ? tenancy.detail : null;
	const firstLoad = tenancy.loading && tenancy.list.length === 0;

	return (
		<Container onRefresh={refresh} refreshing={refreshing && !firstLoad}>
			<TabHeader eyebrow={selected?.unit.name} title="Your tenancy" />

			{tenancy.error ? <ErrorBanner title={tenancy.error} onRetry={refresh} /> : null}
			{firstLoad ? <TenancySkeleton /> : null}
			{!firstLoad && !selected && !tenancy.error ? (
				<EmptyState
					title="No tenancy yet"
					message="When a landlord invites you, the details show up here."
				/>
			) : null}

			{selected ? (
				<>
					<TenancyCard tenancy={selected} />

					<View>
						<SectionTitle title="Details" />
						<ListGroup>
							<Row title="Landlord" detail={selected.landlord ?? 'Not set'} />
							<Row title="Reference" detail={selected.reference_no} />
							<Row title="You joined" detail={TimeHelper.formatDate(selected.joined_at)} />
						</ListGroup>
					</View>

					<View>
						<SectionTitle title="People" />
						{detail ? (
							<ListGroup>
								{detail.housemates.map((person) => (
									<Row
										key={person.id}
										title={person.name}
										detail={`Joined ${TimeHelper.formatDate(person.joined_at)}`}
										pill={person.is_primary ? 'Primary tenant' : undefined}
									/>
								))}
							</ListGroup>
						) : (
							<Text style={themeStyle.muted}>{`${selected.people_count} on this tenancy`}</Text>
						)}
					</View>

					<View>
						<SectionTitle title="Condition of the unit" />
						{detail && detail.unit_conditions.length === 0 ? (
							<EmptyState
								title="No notes shared yet"
								message="Your landlord chooses which condition notes you can see."
							/>
						) : null}
						{detail && detail.unit_conditions.length > 0 ? (
							<ListGroup>
								{detail.unit_conditions.map((note) => (
									<Row
										key={note.id}
										title={note.title}
										detail={[note.description, `Checked ${TimeHelper.formatDate(note.observed_at)}`]
											.filter(Boolean)
											.join('\n')}
									/>
								))}
							</ListGroup>
						) : null}
					</View>
				</>
			) : null}
		</Container>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		row: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: ms(12),
			padding: ms(16),
			minHeight: ms(56)
		},
		rowText: { flex: 1, gap: ms(3) },
		rowTitle: { ...font.medium, color: color.Text, fontSize: ms(15), lineHeight: ms(21) },
		rowDetail: {
			...font.regular,
			color: color.TextSecondary,
			fontSize: ms(14),
			lineHeight: ms(20)
		},
		muted: { ...font.regular, color: color.TextSecondary, fontSize: ms(14) }
	});
