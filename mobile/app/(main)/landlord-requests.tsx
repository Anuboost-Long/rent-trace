import { LandlordContactRequest } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import { handleGetLandlordRequests, handleRequestAction } from '@/api/services/landlord/action';
import { LandlordRequestsAtom } from '@/api/services/landlord/jotai';
import { hasMore } from '@/api/services/landlord/paged';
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
import { Permission } from '@/constants/permissions';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useAtomValue } from 'jotai';
import { ChatCircleDotsIcon, EnvelopeSimpleIcon, PhoneIcon, PlusIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

const STATUS: Record<string, { label: string; tone: PillTone }> = {
	PENDING: { label: 'Waiting', tone: 'warning' },
	ACCEPTED: { label: 'Accepted', tone: 'success' },
	DECLINED: { label: 'Declined', tone: 'danger' },
	CANCELLED: { label: 'Cancelled', tone: 'neutral' },
	REVOKED: { label: 'Revoked', tone: 'neutral' }
};

const FILTERS = [
	{ value: '', label: 'All' },
	...Object.entries(STATUS).map(([value, item]) => ({
		value,
		label: item.label
	}))
];

const COPY = {
	accept: {
		title: 'Accept this request?',
		message: 'The tenant will see your name, email and phone number. You can revoke this later.',
		label: 'Accept',
		tone: 'primary' as const
	},
	decline: {
		title: 'Decline this request?',
		message: 'The tenant is told you declined. Your details stay private.',
		label: 'Decline',
		tone: 'danger' as const
	},
	revoke: {
		title: 'Revoke contact details?',
		message: 'The tenant can no longer see your name, email and phone number.',
		label: 'Revoke',
		tone: 'danger' as const
	}
};

function RequestCard({
	request,
	onChanged
}: Readonly<{ request: LandlordContactRequest; onChanged: () => void }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const mayRespond = usePermission().can(Permission.ContactRespond);
	const [error, setError] = useState('');
	const status = STATUS[request.status] ?? STATUS.PENDING;

	const ask = (action: 'accept' | 'decline' | 'revoke') =>
		Confirm.show({
			title: COPY[action].title,
			message: COPY[action].message,
			confirmLabel: COPY[action].label,
			tone: COPY[action].tone,
			onConfirm: async () => {
				setError('');
				const result = await handleRequestAction(request.id, action);
				if (result && isException(result)) setError(ErrorMessage(result).title);
				else onChanged();
			}
		});

	return (
		<Card>
			<View style={themeStyle.head}>
				<View style={themeStyle.text}>
					<Text
						style={themeStyle.title}
					>{`${request.tenant.first_name} ${request.tenant.last_name}`}</Text>
					<Touchable
						accessibilityLabel={`Open ${request.listing.title}`}
						feedback="fade"
						hitSlop={0}
						onPress={() =>
							NavigationHelper.push({
								pathname: ScreenRoutes.Main.listing(request.listing.id)
							})
						}
					>
						<Text
							style={themeStyle.link}
						>{`${request.listing.title}${request.unit ? ` · ${request.unit.name}` : ''}`}</Text>
					</Touchable>
				</View>
				<StatusPill {...status} />
			</View>
			<Text style={themeStyle.body}>{request.message}</Text>
			<Text style={themeStyle.note}>{`Sent ${TimeHelper.formatDate(request.created_at)}`}</Text>
			{request.tenant_contact ? (
				<View style={themeStyle.contact}>
					<Touchable
						accessibilityLabel={`Email ${request.tenant_contact.email}`}
						feedback="row"
						hitSlop={0}
						onPress={() => Linking.openURL(`mailto:${request.tenant_contact?.email}`)}
						style={themeStyle.contactRow}
					>
						<EnvelopeSimpleIcon size={18} color={theme.colors.Primary} />
						<Text style={themeStyle.body}>{request.tenant_contact.email}</Text>
					</Touchable>
					{request.tenant_contact.phone_number ? (
						<Touchable
							accessibilityLabel={`Call ${request.tenant_contact.phone_number}`}
							feedback="row"
							hitSlop={0}
							onPress={() => Linking.openURL(`tel:${request.tenant_contact?.phone_number}`)}
							style={themeStyle.contactRow}
						>
							<PhoneIcon size={18} color={theme.colors.Primary} />
							<Text style={themeStyle.body}>{request.tenant_contact.phone_number}</Text>
						</Touchable>
					) : null}
				</View>
			) : null}
			{error ? <Banner title={error} /> : null}
			{request.status === 'PENDING' && mayRespond ? (
				<View style={themeStyle.row}>
					<Button label="Accept" buttonStyle={themeStyle.small} onPress={() => ask('accept')} />
					<Button
						label="Decline"
						variant="quiet"
						buttonStyle={themeStyle.small}
						onPress={() => ask('decline')}
					/>
				</View>
			) : null}
			{request.status === 'ACCEPTED' && mayRespond ? (
				<Button label="Revoke contact details" variant="quiet" onPress={() => ask('revoke')} />
			) : null}
		</Card>
	);
}

export default function LandlordRequestsScreen() {
	const list = useAtomValue(LandlordRequestsAtom);
	const [status, setStatus] = useState('');
	const query = { status: status || undefined };

	useEffect(() => {
		void handleGetLandlordRequests({ status: status || undefined });
	}, [status]);

	const firstLoad = list.loading && list.items.length === 0;

	return (
		<Container
			edges={['bottom']}
			onRefresh={() => handleGetLandlordRequests(query)}
			refreshing={list.loading && !firstLoad}
		>
			<FadingScroll>
				{FILTERS.map((item) => (
					<Chip
						key={item.value || 'all'}
						label={item.label}
						selected={status === item.value}
						onPress={() => setStatus(item.value)}
					/>
				))}
			</FadingScroll>
			{list.error ? (
				<Banner
					title={list.error}
					actionLabel="Try again"
					onAction={() => handleGetLandlordRequests(query)}
				/>
			) : null}
			{firstLoad ? <SkeletonBlock height={160} radius={Radius.card} /> : null}
			{!firstLoad && list.items.length === 0 && !list.error ? (
				<EmptyState
					icon={ChatCircleDotsIcon}
					title={status ? 'Nothing here' : 'No contact requests yet'}
					message={
						status
							? 'No requests have this status.'
							: 'When someone asks about one of your listed rentals, it shows up here.'
					}
					actionLabel={status ? 'Show all' : undefined}
					onAction={status ? () => setStatus('') : undefined}
				/>
			) : null}
			{list.items.map((request) => (
				<RequestCard
					key={request.id}
					request={request}
					onChanged={() => handleGetLandlordRequests(query)}
				/>
			))}
			{hasMore(list) ? (
				<Button
					label="Show more"
					variant="tonal"
					icon={PlusIcon}
					pending={list.loading_more}
					onPress={() => handleGetLandlordRequests(query, list.page + 1)}
				/>
			) : null}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		head: {
			flexDirection: 'row',
			alignItems: 'flex-start',
			justifyContent: 'space-between',
			gap: 12
		},
		text: { flex: 1, gap: 2 },
		title: { ...Type.headline, color: color.Text },
		link: { ...Type.callout, color: color.Primary },
		body: { ...Type.body, color: color.Text },
		note: { ...Type.footnote, color: color.TextSecondary },
		contact: {
			gap: 4,
			padding: 12,
			borderRadius: 14,
			backgroundColor: color.PrimarySoft
		},
		contactRow: {
			flexDirection: 'row',
			alignItems: 'center',
			gap: 10,
			minHeight: 36
		},
		row: { flexDirection: 'row', gap: 8 },
		small: { height: 44, paddingHorizontal: 20 }
	});
