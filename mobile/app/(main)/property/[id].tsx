import { LandlordTenancySummary, LandlordUnit, PropertyFile } from '@/@types/landlord/type';
import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import { handleGetLandlordProperty } from '@/api/services/landlord/action';
import { LandlordPropertyAtom } from '@/api/services/landlord/jotai';
import {
	handleDeleteUnit,
	handleSetListingStatus,
	handleSetOccupancy,
	handleUploadPropertyFile,
	propertyFileUrl
} from '@/api/services/landlord/property-action';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Banner from '@/components/common/banner';
import Card from '@/components/common/card';
import { Confirm } from '@/components/common/confirm';
import Container from '@/components/common/container';
import EmptyState from '@/components/common/empty-state';
import FileThumb from '@/components/common/file-thumb';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import RemoteImage from '@/components/common/remote-image';
import SectionTitle from '@/components/common/section-title';
import StatusPill from '@/components/common/status-pill';
import { Success } from '@/components/common/success-dialog';
import TabSwitcher, { TabItem } from '@/components/common/tab-switcher';
import ChipField from '@/components/input/chip-field';
import PropertyFileSheet from '@/components/landlord/property-file-sheet';
import PropertyPhoto from '@/components/landlord/property-photo';
import UnitSheet from '@/components/landlord/unit-sheet';
import SkeletonBlock from '@/components/skeleton/skeleton-block';
import { Dimension, Radius, Space } from '@/constants/dimension';
import { Permission } from '@/constants/permissions';
import {
	ListingStatusHint,
	ListingStatusLabel,
	ListingTone,
	MANUAL_OCCUPANCY_STATUSES,
	OccupancyLabel,
	OccupancyTone,
	PUBLIC_LISTING_STATUSES,
	PropertyStatusLabel,
	PropertyTypeLabel,
	RentFrequencyLabel,
	UnitTypeLabel
} from '@/constants/resources/landlord-resource';
import { TenancyStatusLabel, TenancyStatusTone } from '@/constants/resources/tenancy-resource';
import { ScreenRoutes } from '@/constants/screen';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import usePermission from '@/hooks/usePermission';
import { coverOf } from '@/hooks/usePropertyCover';
import useSourcePrompt from '@/hooks/useSourcePrompt';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { pickPaper, pickPhotos } from '@/utils/file-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { monthlyRent } from '@/utils/rent-helper';
import { TimeHelper } from '@/utils/time-helper';
import { useLocalSearchParams } from 'expo-router';
import { useAtomValue } from 'jotai';
import {
	ImagesIcon,
	KeyIcon,
	MagnifyingGlassIcon,
	PencilSimpleIcon,
	PlusIcon
} from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabKey = 'overview' | 'units' | 'files';
const TABS: TabItem<TabKey>[] = [
	{ value: 'overview', label: 'Overview' },
	{ value: 'units', label: 'Units' },
	{ value: 'files', label: 'Files' }
];

const LANDLORD_LISTING = [
	'DRAFT',
	'AVAILABLE',
	'PARTIALLY_AVAILABLE',
	'FULLY_OCCUPIED',
	'UNLISTED'
].map((value) => ({ value, label: ListingStatusLabel[value] }));
const ADMIN_ONLY = ['SUSPENDED', 'ARCHIVED'];
const GRID = 3;
const HERO_HEIGHT = 300;
const GAP = 8;

const MAX_PROPERTY_PHOTOS = 30;

export default function PropertyDetailScreen() {
	const prompt = useSourcePrompt();
	const { id } = useLocalSearchParams<{ id: string }>();
	const propertyId = Number(id);
	const { themeStyle } = useThemeStyle(styles);
	const { top } = useSafeAreaInsets();
	const { can } = usePermission();
	const { detail, loading, error: loadError } = useAtomValue(LandlordPropertyAtom);
	const property = detail?.id === propertyId ? detail : null;
	const [tab, setTab] = useState<TabKey>('overview');
	const [error, setError] = useState('');
	const [listing, setListing] = useState<string>('');
	const [unitSheet, setUnitSheet] = useState<LandlordUnit | 'new' | null>(null);
	const [openFile, setOpenFile] = useState<PropertyFile | null>(null);
	const [target, setTarget] = useState('property');

	const [tenancies, setTenancies] = useState<LandlordTenancySummary[]>([]);

	useEffect(() => {
		void handleGetLandlordProperty(propertyId);
		void ApiService({
			url: EndPoints.landlord_tenancies,
			params: { property_id: propertyId }
		}).then((result) => {
			if (!isException(result)) setTenancies(result.data.results as LandlordTenancySummary[]);
		});
	}, [propertyId]);

	if (!property) {
		return (
			<Container edges={['top', 'bottom']}>
				{loadError ? (
					<Banner
						title={loadError}
						actionLabel="Try again"
						onAction={() => handleGetLandlordProperty(propertyId)}
					/>
				) : null}
				{loading || !loadError ? <SkeletonBlock height={220} radius={Radius.card} /> : null}
			</Container>
		);
	}

	const name = property.property_name ?? property.address_line_1;
	const locked = ADMIN_ONLY.includes(property.listing_status);
	const chosenListing = listing || property.listing_status;
	const cell =
		(Math.min(Dimension.ScreenWidth, Dimension.ContentMaxWidth) -
			Space.screen * 2 -
			GAP * (GRID - 1)) /
		GRID;
	const photos = property.files.filter((file) => file.kind === 'PHOTO');
	const documents = property.files.filter((file) => file.kind === 'DOCUMENT');
	const occupiedUnits = property.units.filter((unit) => unit.occupancy_status === 'OCCUPIED');
	const occupied = occupiedUnits.length;
	const monthlyIncome = occupiedUnits.reduce(
		(total, unit) => total + monthlyRent(unit.rent_amount, unit.rent_frequency),
		0
	);
	const sortedPhotos = [...photos].sort((a, b) => Number(b.is_cover) - Number(a.is_cover));
	const [leadPhoto, ...otherPhotos] = sortedPhotos;

	const run = async (action: Promise<unknown>) => {
		setError('');
		const result = await action;
		if (result && isException(result as never)) {
			setError(ErrorMessage(result as never).title);
			return false;
		}
		return true;
	};

	const removeUnit = (unit: LandlordUnit) =>
		Confirm.show({
			title: `Remove ${unit.name}?`,
			message: 'Units with tenancies cannot be removed.',
			confirmLabel: 'Remove unit',
			tone: 'danger',
			onConfirm: async () => void (await run(handleDeleteUnit(propertyId, unit.id)))
		});

	const upload = async (kind: 'PHOTO' | 'DOCUMENT') => {
		const picked =
			kind === 'PHOTO'
				? await pickPhotos(prompt.picker, {
						limit: Math.max(1, MAX_PROPERTY_PHOTOS - photos.length)
					})
				: [await pickPaper(prompt.picker)].filter((file) => file !== null);
		const unitId = target === 'property' ? null : Number(target);
		let added = 0;
		for (const file of picked) {
			if (!(await run(handleUploadPropertyFile(propertyId, unitId, file, kind)))) break;
			added += 1;
		}
		if (added > 0 && added === picked.length) {
			Success.show(
				added === 1 ? 'File added' : 'Files added',
				added === 1
					? 'Your file was added successfully.'
					: `Your ${added} files were added successfully.`
			);
		}
	};

	const unitTargets = [
		{ value: 'property', label: 'Whole property' },
		...property.units.map((unit) => ({
			value: String(unit.id),
			label: unit.name
		}))
	];

	return (
		<Container
			edges={['bottom']}
			onRefresh={() => handleGetLandlordProperty(propertyId)}
			refreshing={loading}
		>
			<View style={[themeStyle.hero, { height: HERO_HEIGHT + top }]}>
				<PropertyPhoto
					propertyId={propertyId}
					file={coverOf(property.files)}
					label={name}
					shade={200}
				/>
				{photos.length > 0 ? (
					<Touchable
						accessibilityLabel={`${photos.length} photos, open files`}
						feedback="scale"
						onPress={() => setTab('files')}
						style={[themeStyle.photoCount, { top: top + 12 }]}
					>
						<ImagesIcon size={16} color="#FFFFFF" weight="fill" />
						<Text
							style={themeStyle.photoCountText}
						>{`${photos.length} photo${photos.length === 1 ? '' : 's'}`}</Text>
					</Touchable>
				) : null}
				<View style={themeStyle.heroText}>
					<View style={themeStyle.pills}>
						<StatusPill
							label={ListingStatusLabel[property.listing_status]}
							tone={ListingTone[property.listing_status]}
						/>
						<StatusPill
							label={PropertyTypeLabel[property.property_type] ?? property.property_type}
						/>
						{property.property_status === 'ACTIVE' ? null : (
							<StatusPill label={PropertyStatusLabel[property.property_status]} tone="warning" />
						)}
					</View>
					<Text accessibilityRole="header" style={themeStyle.title}>
						{name}
					</Text>
					{property.property_name ? (
						<Text style={themeStyle.address}>
							{[property.address_line_1, property.address_line_2].filter(Boolean).join(', ')}
						</Text>
					) : property.address_line_2 ? (
						<Text style={themeStyle.address}>{property.address_line_2}</Text>
					) : null}
					<Text style={themeStyle.address}>
						{`${property.suburb} ${property.state} ${property.postcode}`}
					</Text>
				</View>
			</View>

			<View style={themeStyle.stats}>
				<View style={themeStyle.stat}>
					<Text style={themeStyle.statValue}>{property.units.length}</Text>
					<Text style={themeStyle.statLabel}>{property.units.length === 1 ? 'Unit' : 'Units'}</Text>
				</View>
				<View style={themeStyle.stat}>
					<Text style={themeStyle.statValue}>{`${occupied} of ${property.units.length}`}</Text>
					<Text style={themeStyle.statLabel}>Occupied</Text>
				</View>
				<View style={themeStyle.stat}>
					<Text style={themeStyle.statValue}>
						{monthlyIncome ? `$${Math.round(monthlyIncome).toLocaleString('en-AU')}` : '–'}
					</Text>
					<Text style={themeStyle.statLabel}>Rent each month</Text>
				</View>
			</View>

			{can(Permission.PropertyUpdate) || can(Permission.TenancyCreate) ? (
				<View style={themeStyle.actions}>
					{can(Permission.PropertyUpdate) ? (
						<Button
							label="Edit"
							variant="tonal"
							icon={PencilSimpleIcon}
							buttonStyle={themeStyle.action}
							onPress={() =>
								NavigationHelper.push({ pathname: ScreenRoutes.Main.property_edit(propertyId) })
							}
						/>
					) : null}
					{can(Permission.TenancyCreate) ? (
						<Button
							label="New tenancy"
							icon={KeyIcon}
							buttonStyle={themeStyle.action}
							onPress={() =>
								NavigationHelper.push({
									pathname: ScreenRoutes.Main.tenancy_new_screen,
									params: { propertyId: String(propertyId) }
								})
							}
						/>
					) : null}
				</View>
			) : null}

			{error ? <Banner title={error} /> : null}
			<TabSwitcher label="Property sections" tabs={TABS} value={tab} onChange={setTab} />

			{tab === 'overview' ? (
				<View style={themeStyle.stack}>
					<Card>
						<Text style={themeStyle.cardTitle}>Public listing</Text>
						<Text style={themeStyle.strong}>{ListingStatusLabel[property.listing_status]}</Text>
						<Text style={themeStyle.meta}>{ListingStatusHint[property.listing_status]}</Text>
						{PUBLIC_LISTING_STATUSES.includes(property.listing_status) ? (
							<Button
								label="View public listing"
								variant="quiet"
								onPress={() =>
									NavigationHelper.push({
										pathname: ScreenRoutes.Main.listing(propertyId)
									})
								}
							/>
						) : null}
						{locked ? (
							<Text style={themeStyle.meta}>
								An admin has locked this listing. Contact support to change it.
							</Text>
						) : can(Permission.PropertyPublish) ? (
							<>
								<ChipField
									label="Listing status"
									options={LANDLORD_LISTING}
									value={chosenListing}
									onChange={setListing}
								/>
								<Button
									label="Update listing"
									disable={chosenListing === property.listing_status}
									onPress={async () => {
										if (await run(handleSetListingStatus(propertyId, chosenListing)))
											setListing('');
									}}
								/>
							</>
						) : null}
					</Card>
					<ListGroup
						title="Tenancies"
						footer={tenancies.length === 0 ? 'Nobody is renting here yet.' : undefined}
					>
						{tenancies.map((item) => {
							const ready = item.status === 'DRAFT' && item.tenant_count > 0;
							return (
								<ListRow
									key={item.id}
									title={item.unit.name}
									subtitle={
										item.end_date
											? `${TimeHelper.formatDate(item.start_date)} to ${TimeHelper.formatDate(item.end_date)}`
											: `From ${TimeHelper.formatDate(item.start_date)}`
									}
									trailing={
										<StatusPill
											label={ready ? 'Ready to start' : TenancyStatusLabel[item.status]}
											tone={ready ? 'success' : TenancyStatusTone[item.status]}
										/>
									}
									onPress={() =>
										NavigationHelper.push({
											pathname: ScreenRoutes.Main.landlord_tenancy(item.id)
										})
									}
								/>
							);
						})}
						{can(Permission.TenancyCreate) ? (
							<ListRow
								icon={PlusIcon}
								title="New tenancy"
								onPress={() =>
									NavigationHelper.push({
										pathname: ScreenRoutes.Main.tenancy_new_screen,
										params: { propertyId: String(propertyId) }
									})
								}
							/>
						) : null}
					</ListGroup>
					{property.public_description ? (
						<ListGroup title="Shown to the public">
							<ListRow title={property.public_description} titleLines={0} />
						</ListGroup>
					) : null}
					{property.private_notes ? (
						<ListGroup title="Private notes" footer="Only you can see these.">
							<ListRow title={property.private_notes} titleLines={0} />
						</ListGroup>
					) : null}
					<ListGroup title="Owners">
						{property.owners.map((entry) => (
							<ListRow
								key={`${entry.owner.id}-${entry.valid_from}`}
								title={`${entry.owner.first_name} ${entry.owner.last_name}`}
								subtitle={`Since ${TimeHelper.formatDate(entry.valid_from)}${entry.ownership_percentage ? ` · ${entry.ownership_percentage}%` : ''}`}
								trailing={
									entry.is_primary_owner ? (
										<StatusPill label="Primary owner" tone="primary" />
									) : undefined
								}
							/>
						))}
					</ListGroup>
					<ListGroup>
						<ListRow title="Added" value={TimeHelper.formatDate(property.created_at)} />
						<ListRow title="Last changed" value={TimeHelper.formatDate(property.updated_at)} />
					</ListGroup>
				</View>
			) : null}

			{tab === 'units' ? (
				<View style={themeStyle.stack}>
					<SectionTitle
						title={`${property.units.length} unit${property.units.length === 1 ? '' : 's'}`}
						actionLabel={can(Permission.PropertyUpdate) ? 'Add a unit' : undefined}
						onAction={can(Permission.PropertyUpdate) ? () => setUnitSheet('new') : undefined}
					/>
					{property.units.length === 0 ? (
						<EmptyState
							icon={PlusIcon}
							title="No units yet"
							message="Add the unit people can rent, for example the whole house or a room."
							actionLabel={can(Permission.PropertyUpdate) ? 'Add a unit' : undefined}
							onAction={can(Permission.PropertyUpdate) ? () => setUnitSheet('new') : undefined}
						/>
					) : null}
					{property.units.map((unit) => (
						<Card key={unit.id}>
							<View style={themeStyle.unitHead}>
								<View style={themeStyle.unitText}>
									<Text style={themeStyle.cardTitle}>{unit.name}</Text>
									<Text style={themeStyle.meta}>
										{`${UnitTypeLabel[unit.unit_type] ?? unit.unit_type}${unit.max_occupants ? ` · up to ${unit.max_occupants} people` : ''}`}
									</Text>
								</View>
								<StatusPill
									label={OccupancyLabel[unit.occupancy_status]}
									tone={OccupancyTone[unit.occupancy_status]}
								/>
							</View>
							<Text style={themeStyle.rent}>
								{unit.rent_amount
									? `$${Number(unit.rent_amount).toLocaleString('en-AU')} ${RentFrequencyLabel[unit.rent_frequency ?? 'WEEKLY'].toLowerCase()}`
									: 'Rent not set'}
							</Text>
							{unit.description ? <Text style={themeStyle.meta}>{unit.description}</Text> : null}
							<StatusPill
								label={unit.is_public ? 'Shown in the listing' : 'Hidden from the listing'}
								tone={unit.is_public ? 'success' : 'neutral'}
							/>
							{unit.occupancy_status !== 'OCCUPIED' && can(Permission.PropertyUpdate) ? (
								<ChipField
									label="Occupancy"
									options={MANUAL_OCCUPANCY_STATUSES.map((value) => ({
										value,
										label: OccupancyLabel[value]
									}))}
									value={unit.occupancy_status}
									onChange={(value) => void run(handleSetOccupancy(propertyId, unit.id, value))}
								/>
							) : null}
							{can(Permission.PropertyUpdate) ? (
								<View style={themeStyle.row}>
									<Button
										label="Edit"
										variant="tonal"
										buttonStyle={themeStyle.action}
										onPress={() => setUnitSheet(unit)}
									/>
									<Button
										label="Remove"
										variant="quiet"
										buttonStyle={themeStyle.action}
										onPress={() => removeUnit(unit)}
									/>
								</View>
							) : null}
						</Card>
					))}
				</View>
			) : null}

			{tab === 'files' ? (
				<View style={themeStyle.stack}>
					{can(Permission.PropertyUpdate) ? (
						<>
							<ChipField
								label="Add files to"
								options={unitTargets}
								value={target}
								onChange={setTarget}
							/>
							<View style={themeStyle.row}>
								<Button
									label="Add photos"
									variant="tonal"
									buttonStyle={themeStyle.action}
									onPress={() => upload('PHOTO')}
								/>
								<Button
									label="Add a document"
									variant="tonal"
									buttonStyle={themeStyle.action}
									onPress={() => upload('DOCUMENT')}
								/>
							</View>
						</>
					) : null}
					<SectionTitle title={`Photos (${photos.length})`} />
					{photos.length === 0 ? (
						<EmptyState
							icon={MagnifyingGlassIcon}
							title="No photos yet"
							message="Photos appear in the public listing. The cover photo is shown first."
						/>
					) : (
						<View style={themeStyle.photos}>
							<Touchable
								accessibilityLabel={leadPhoto.caption ?? leadPhoto.original_name}
								feedback="scale"
								onPress={() => setOpenFile(leadPhoto)}
								style={themeStyle.lead}
							>
								<RemoteImage
									uri={propertyFileUrl(propertyId, leadPhoto)}
									authorized
									style={themeStyle.leadImage}
								/>
								{leadPhoto.is_cover ? (
									<View style={themeStyle.cover}>
										<Text style={themeStyle.coverText}>Cover</Text>
									</View>
								) : null}
							</Touchable>
							<View style={themeStyle.grid}>
								{otherPhotos.map((file) => (
									<Touchable
										key={file.id}
										accessibilityLabel={file.caption ?? file.original_name}
										feedback="scale"
										onPress={() => setOpenFile(file)}
										style={{ width: cell, height: cell }}
									>
										<RemoteImage
											uri={propertyFileUrl(propertyId, file)}
											authorized
											style={{ width: cell, height: cell, borderRadius: 14 }}
										/>
									</Touchable>
								))}
							</View>
						</View>
					)}
					<ListGroup title={`Documents (${documents.length})`}>
						{documents.map((file) => (
							<ListRow
								key={file.id}
								leading={
									<FileThumb
										mimeType={file.mime_type}
										remoteUrl={propertyFileUrl(propertyId, file)}
									/>
								}
								title={file.original_name}
								titleLines={1}
								subtitle={file.caption ?? undefined}
								onPress={() => setOpenFile(file)}
							/>
						))}
					</ListGroup>
				</View>
			) : null}

			{unitSheet ? (
				<UnitSheet
					propertyId={propertyId}
					unit={unitSheet === 'new' ? undefined : unitSheet}
					onClose={() => setUnitSheet(null)}
				/>
			) : null}
			{openFile ? (
				<PropertyFileSheet
					propertyId={propertyId}
					file={openFile}
					onClose={() => setOpenFile(null)}
				/>
			) : null}
			{prompt.sheet}
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		hero: {
			marginHorizontal: -Space.screen,
			marginTop: -12,
			justifyContent: 'flex-end',
			borderBottomLeftRadius: Radius.sheet,
			borderBottomRightRadius: Radius.sheet,
			overflow: 'hidden',
			backgroundColor: color.PrimarySoft
		},
		heroText: { padding: Space.screen, gap: 6 },
		photoCount: {
			position: 'absolute',
			top: 14,
			right: 14,
			flexDirection: 'row',
			alignItems: 'center',
			gap: 6,
			paddingHorizontal: 12,
			paddingVertical: 8,
			borderRadius: 16,
			backgroundColor: 'rgba(0,0,0,0.55)'
		},
		photoCountText: { ...Type.caption, color: '#FFFFFF' },
		pills: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
		title: { ...Type.largeTitle, color: '#FFFFFF' },
		address: { ...Type.callout, color: 'rgba(255,255,255,0.82)' },
		stats: {
			flexDirection: 'row',
			borderRadius: Radius.card,
			backgroundColor: color.Surface,
			borderWidth: StyleSheet.hairlineWidth,
			borderColor: color.Border,
			paddingVertical: 16
		},
		stat: { flex: 1, alignItems: 'center', gap: 2 },
		statValue: { ...Type.title, color: color.Text },
		statLabel: { ...Type.caption, color: color.TextSecondary },
		photos: { gap: GAP },
		lead: { width: '100%', height: 210, borderRadius: Radius.card, overflow: 'hidden' },
		leadImage: { width: '100%', height: 210 },
		meta: { ...Type.callout, color: color.TextSecondary },
		strong: { ...Type.bodyStrong, color: color.Text },
		cardTitle: { ...Type.headline, color: color.Text },
		rent: { ...Type.title, color: color.Primary },
		stack: { gap: 16 },
		actions: { flexDirection: 'row', gap: 8 },
		row: { flexDirection: 'row', gap: 8 },
		action: { flex: 1, height: 48 },
		unitHead: {
			flexDirection: 'row',
			alignItems: 'flex-start',
			justifyContent: 'space-between',
			gap: 12
		},
		unitText: { flex: 1, gap: 2 },
		grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP },
		cover: {
			position: 'absolute',
			left: 6,
			bottom: 6,
			paddingHorizontal: 8,
			paddingVertical: 3,
			borderRadius: 10,
			backgroundColor: 'rgba(0,0,0,0.65)'
		},
		coverText: { ...Type.caption, color: '#FFFFFF' }
	});
