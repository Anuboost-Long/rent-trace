import { isException } from '@/api/api-helper';
import { handleAuthRemovePicture, handleAuthSetPicture } from '@/api/services/auth/action';
import Button from '@/components/button/button';
import Touchable from '@/components/button/touchable';
import Avatar from '@/components/common/avatar';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import SectionTitle from '@/components/common/section-title';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useProfileForm from '@/hooks/useProfileForm';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage } from '@/utils/error-message-helper';
import { TimeHelper } from '@/utils/time-helper';
import * as ImagePicker from 'expo-image-picker';
import { CameraIcon, EnvelopeSimpleIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function EditProfileScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { profile } = useSession();
	const form = useProfileForm(profile);
	const [pictureError, setPictureError] = useState('');

	const choosePicture = async () => {
		setPictureError('');
		const picked = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ['images'],
			allowsEditing: true,
			aspect: [1, 1],
			quality: 0.85
		});
		if (picked.canceled) return;
		const result = await handleAuthSetPicture(picked.assets[0]);
		if (result && isException(result)) setPictureError(ErrorMessage(result).title);
	};

	const removePicture = async () => {
		setPictureError('');
		const result = await handleAuthRemovePicture();
		if (result && isException(result)) setPictureError(ErrorMessage(result).title);
	};

	return (
		<Container
			edges={['bottom']}
			footer={
				<Button
					label={form.saved ? 'Saved' : 'Save changes'}
					pending={form.pending}
					disable={!form.changed}
					onPress={form.save}
				/>
			}
		>
			<View style={themeStyle.avatarBlock}>
				<View style={themeStyle.avatarFrame}>
					<Avatar profile={profile} size={104} />
					<Touchable
						accessibilityLabel={
							profile?.picture_id == null ? 'Add profile photo' : 'Change profile photo'
						}
						feedback="scale"
						onPress={choosePicture}
						style={themeStyle.camera}
					>
						<CameraIcon size={20} color={theme.colors.OnPrimary} />
					</Touchable>
				</View>
				{profile?.picture_id == null ? null : (
					<Touchable
						accessibilityLabel="Remove profile photo"
						feedback="fade"
						haptic={false}
						onPress={removePicture}
						style={themeStyle.removePhoto}
					>
						<Text style={themeStyle.removePhotoLabel}>Remove photo</Text>
					</Touchable>
				)}
			</View>

			{pictureError ? <Banner title={pictureError} /> : null}
			{form.errors.form ? <Banner title={form.errors.form} /> : null}

			<View style={themeStyle.fields}>
				<SectionTitle title="Name" />
				<LabelInput
					label="First name"
					value={form.first}
					onChangeText={form.setFirst}
					errorMessage={form.errors.first_name}
					autoCapitalize="words"
					autoComplete="given-name"
					textContentType="givenName"
				/>
				<LabelInput
					label="Last name"
					value={form.last}
					onChangeText={form.setLast}
					errorMessage={form.errors.last_name}
					autoCapitalize="words"
					autoComplete="family-name"
					textContentType="familyName"
				/>
			</View>

			<View style={themeStyle.fields}>
				<SectionTitle title="Contact" />
				<LabelInput
					label="Phone"
					value={form.phone}
					onChangeText={form.setPhone}
					errorMessage={form.errors.phone_number}
					keyboardType="phone-pad"
					autoComplete="tel"
					textContentType="telephoneNumber"
				/>
			</View>

			<ListGroup title="Sign-in email">
				<ListRow
					icon={EnvelopeSimpleIcon}
					title={profile?.email ?? ''}
					subtitle="Your email can't be changed here"
				/>
			</ListGroup>

			<ListGroup title="Account details">
				<ListRow title="Role" value={profile?.role_names?.join(', ') || 'None yet'} />
				<ListRow
					title="Sign-in method"
					value={profile?.auth_method === 'GOOGLE' ? 'Google' : 'Email and password'}
				/>
				<ListRow
					title="Email verified"
					value={
						profile?.email_verified_at
							? TimeHelper.formatDate(profile.email_verified_at)
							: 'Not yet'
					}
				/>
				<ListRow
					title="Member since"
					value={profile?.created_at ? TimeHelper.formatDate(profile.created_at) : ''}
				/>
				<ListRow
					title="Last sign-in"
					value={profile?.last_login_at ? TimeHelper.formatDate(profile.last_login_at) : 'Never'}
				/>
			</ListGroup>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		avatarBlock: { alignItems: 'center', gap: 8, paddingVertical: 8 },
		avatarFrame: { position: 'relative' },
		camera: {
			position: 'absolute',
			right: -2,
			bottom: -2,
			width: 40,
			height: 40,
			borderRadius: 20,
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: color.Primary,
			borderWidth: 3,
			borderColor: color.Background
		},
		removePhoto: {
			minHeight: 32,
			alignItems: 'center',
			justifyContent: 'center',
			paddingHorizontal: 12
		},
		removePhotoLabel: { ...Type.footnote, color: color.Danger, fontWeight: '600' },
		fields: { gap: 14 }
	});
