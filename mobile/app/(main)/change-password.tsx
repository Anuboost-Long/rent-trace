import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import LabelInput from '@/components/input/label-input';
import useChangePasswordForm from '@/hooks/useChangePasswordForm';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ShieldCheckIcon, SignOutIcon } from 'phosphor-react-native';
import { StyleSheet, Switch, View } from 'react-native';

export default function ChangePasswordScreen() {
	const { themeStyle, theme } = useThemeStyle(styles);
	const { profile } = useSession();
	const hasPassword = profile?.auth_method !== 'GOOGLE';
	const needsCode = profile?.mfa_status === 'VERIFIED';
	const form = useChangePasswordForm(needsCode);

	if (!hasPassword) {
		return (
			<Container edges={['bottom']}>
				<ListGroup title="Password">
					<ListRow
						icon={ShieldCheckIcon}
						title="You sign in with Google"
						subtitle="There is no RentTrace password to change. Manage your password in your Google account."
					/>
				</ListGroup>
			</Container>
		);
	}

	return (
		<Container
			edges={['bottom']}
			footer={
				<Button
					label={form.pending ? 'Changing password…' : 'Change password'}
					pending={form.pending}
					onPress={form.submit}
				/>
			}
		>
			{form.changed ? (
				<Banner
					tone="success"
					title="Your password is changed."
					message="Use it the next time you log in."
				/>
			) : null}
			{form.errors.form &&
			!form.errors.current_password &&
			!form.errors.new_password &&
			!form.errors.code ? (
				<Banner title={form.errors.form} />
			) : null}

			<View style={themeStyle.fields}>
				<LabelInput
					label="Current password"
					value={form.current}
					onChangeText={form.setCurrent}
					errorMessage={form.errors.current_password}
					isPassword
					autoComplete="current-password"
					textContentType="password"
				/>
				<LabelInput
					label="New password"
					value={form.next}
					onChangeText={form.setNext}
					errorMessage={form.errors.new_password}
					isPassword
					autoComplete="new-password"
					textContentType="newPassword"
				/>
				{needsCode ? (
					<LabelInput
						label="Authenticator code"
						value={form.code}
						onChangeText={form.setCode}
						errorMessage={form.errors.code}
						keyboardType="number-pad"
						autoComplete="one-time-code"
						textContentType="oneTimeCode"
					/>
				) : null}
			</View>

			<ListGroup>
				<ListRow
					icon={SignOutIcon}
					title="Sign me out of my other devices"
					trailing={
						<Switch
							accessibilityLabel="Sign me out of my other devices"
							value={form.signOutOthers}
							onValueChange={form.setSignOutOthers}
							trackColor={{
								false: theme.colors.SurfaceMuted,
								true: theme.colors.Primary
							}}
							thumbColor={theme.colors.Surface}
						/>
					}
				/>
			</ListGroup>
		</Container>
	);
}

const styles = (_color: unknown) => StyleSheet.create({ fields: { gap: 14 } });
