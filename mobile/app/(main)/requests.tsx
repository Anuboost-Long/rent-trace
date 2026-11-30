import { ContactRequest } from '@/@types/contact/type';
import { isException } from '@/api/api-helper';
import {
	handleCancelContactRequest,
	handleGetContactRequests
} from '@/api/services/contact/action';
import { ContactAtom } from '@/api/services/contact/jotai';
import ContactCard from '@/components/app/contact-card';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import Chip from '@/components/common/chip';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FadingScroll from '@/components/common/fading-scroll';
import StatusPill, { PillTone } from '@/components/common/status-pill';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Radius } from '@/constants/dimension';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { ChatCircleDotsIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

const STATUS: Record<string, { label: string; tone: PillTone }> = {
	PENDING: { label: 'Waiting', tone: 'warning' },
	ACCEPTED: { label: 'Accepted', tone: 'success' },
	DECLINED: { label: 'Declined', tone: 'danger' },
	CANCELLED: { label: 'Cancelled', tone: 'neutral' },
	REVOKED: { label: 'Revoked', tone: 'neutral' }
};

const FILTERS = [
	{ value: '', label: 'All' },
	{ value: 'PENDING', label: 'Waiting' },
	{ value: 'ACCEPTED', label: 'Accepted' },
	{ value: 'DECLINED', label: 'Declined' },
	{ value: 'CANCELLED', label: 'Cancelled' },
	{ value: 'REVOKED', label: 'Revoked' }
];

function RequestCard({ request }: Readonly<{ request: ContactRequest }>) {
	const { themeStyle } = useThemeStyle(styles);
	const [error, setError] = useState('');
	const status = STATUS[request.status] ?? STATUS.PENDING;

	const cancel = () =>
		Confirm.show({
			title: 'Cancel this request?',
			message: 'Your landlord will no longer see it. You can send a new one later.',
			confirmLabel: 'Cancel request',
			tone: 'danger',
			onConfirm: async () => {
				const result = await handleCancelContactRequest(request.id);
				if (result && isException(result)) setError(ErrorMessage(result).title);
			}
		});

	return (
		<View style={themeStyle.item}>
			<Card>
				<View style={themeStyle.head}>
					<Touchable
						accessibilityLabel={`Open ${request.listing.title}`}
						feedback="fade"
						hitSlop={0}
						onPress={() =>
							NavigationHelper.push({
								pathname: ScreenRoutes.Main.listing(request.listing.id)
							})
						}
						style={themeStyle.place}
					>
						<Text style={themeStyle.title}>{request.listing.title}</Text>
						<Text style={themeStyle.note}>
							{`${request.unit ? `${request.unit.name} · ` : ''}${request.listing.suburb} ${request.listing.state}`}
						</Text>
					</Touchable>
					<StatusPill {...status} />
				</View>
				<Text style={themeStyle.message}>{request.message}</Text>
				<Text style={themeStyle.note}>{`Sent ${TimeHelper.formatDate(request.created_at)}`}</Text>
				{error ? <Banner title={error} /> : null}
				{request.status === 'PENDING' ? (
					<Button label="Cancel request" variant="quiet" onPress={cancel} />
				) : null}
			</Card>
			{request.status === 'ACCEPTED' && request.landlord ? (
				<ContactCard landlord={request.landlord} />
			) : null}
		</View>
	);
}

export default function RequestsScreen() {
	const { loading, requests } = useAtomValue(ContactAtom);
	const [filter, setFilter] = useState('');
	const shown = filter ? requests.filter((request) => request.status === filter) : requests;

	useEffect(() => {
		void handleGetContactRequests();
	}, []);

	return (
		<Container
			edges={['bottom']}
			onRefresh={handleGetContactRequests}
			refreshing={loading && requests.length > 0}
		>
			<FadingScroll>
				{FILTERS.map((item) => (
					<Chip
						key={item.value || 'all'}
						label={item.label}
						selected={filter === item.value}
						onPress={() => setFilter(item.value)}
					/>
				))}
			</FadingScroll>
			{loading && requests.length === 0 ? (
				<SkeletonBlock height={160} radius={Radius.card} />
			) : null}
			{!loading && shown.length === 0 ? (
				<EmptyState
					icon={ChatCircleDotsIcon}
					title={filter ? 'Nothing here' : 'No contact requests yet'}
					message={
						filter
							? 'No requests have this status.'
							: 'Find a rental and ask the landlord to get in touch. Your requests show up here.'
					}
					actionLabel={filter ? 'Show all' : 'Browse rentals'}
					onAction={() =>
						filter
							? setFilter('')
							: NavigationHelper.navigate({
									pathname: ScreenRoutes.Tab.explore_screen
								})
					}
				/>
			) : null}
			{shown.map((request) => (
				<RequestCard key={request.id} request={request} />
			))}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		item: { gap: 12 },
		head: {
			flexDirection: 'row',
			alignItems: 'flex-start',
			justifyContent: 'space-between',
			gap: 12
		},
		place: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		message: { ...Type.body, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary }
	});
