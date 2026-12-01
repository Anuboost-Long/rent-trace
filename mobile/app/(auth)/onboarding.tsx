import { Role } from '@/@types/auth/type';
import { isException } from '@/api/api-helper';
import { handleAuthOnboarding } from '@/api/services/auth/action';
import RoleCard from '@/components/app/role-card';
import Button from '@/components/button/button';
import Banner from '@/components/common/banner';
import Container from '@/components/common/container';
import LabelInput from '@/components/input/label-input';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useSession from '@/hooks/useSession';
import useThemeStyle from '@/hooks/useThemeStyle';
import { ErrorMessage, FieldErrors } from '@/utils/error-message-helper';
import { FormValidation } from '@/utils/form-validation-helper';
import { NavigationHelper } from '@/utils/navigation-helper';
import { useLocalSearchParams } from 'expo-router';
import { Buildings, House } from 'phosphor-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function OnboardingScreen() {
	const { themeStyle } = useThemeStyle(styles);
	const { redirect } = useLocalSearchParams<{ redirect?: string }>();
	const { profile } = useSession();
	const [first, setFirst] = useState(profile?.first_name ?? '');
	const [last, setLast] = useState(profile?.last_name ?? '');
	const [role, setRole] = useState<Role>('TENANT');
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [failure, setFailure] = useState('');
	const [pending, setPending] = useState(false);

	const submit = async () => {
		setFailure('');
		const missing: Record<string, string> = {};
		if (!FormValidation.isFilled(first)) missing.first_name = 'Enter your first name.';
		if (!FormValidation.isFilled(last)) missing.last_name = 'Enter your last name.';
		setErrors(missing);
		if (Object.keys(missing).length > 0) return;

		setPending(true);
		const result = await handleAuthOnboarding({
			first_name: first.trim(),
			last_name: last.trim(),
			role
		});
		setPending(false);
		if (result && isException(result)) {
			setErrors(FieldErrors(result));
			return setFailure(ErrorMessage(result).title);
		}
		NavigationHelper.afterSignIn(redirect);
	};

	return (
		<Container
			edges={['bottom']}
			footer={<Button label="Continue" pending={pending} onPress={submit} />}
		>
			<View style={themeStyle.heading}>
				<Text accessibilityRole="header" style={themeStyle.title}>
					Finish setting up
				</Text>
				<Text style={themeStyle.subtitle}>
					Tell us your name and how you will use RentTrace. The role is recorded on your account.
				</Text>
			</View>
			{failure && !Object.values(errors).some(Boolean) ? <Banner title={failure} /> : null}
			<View style={themeStyle.stack}>
				<LabelInput
					label="First name"
					value={first}
					onChangeText={setFirst}
					errorMessage={errors.first_name}
					autoCapitalize="words"
					autoComplete="given-name"
					textContentType="givenName"
				/>
				<LabelInput
					label="Last name"
					value={last}
					onChangeText={setLast}
					errorMessage={errors.last_name}
					autoCapitalize="words"
					autoComplete="family-name"
					textContentType="familyName"
				/>
			</View>
			<View accessibilityRole="radiogroup" style={themeStyle.stack}>
				<RoleCard
					title="Tenant"
					description="I'm renting a home"
					icon={House}
					selected={role === 'TENANT'}
					onPress={() => setRole('TENANT')}
				/>
				<RoleCard
					title="Landlord"
					description="I own or manage a rental property"
					icon={Buildings}
					selected={role === 'LANDLORD'}
					onPress={() => setRole('LANDLORD')}
				/>
			</View>
		</Container>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		heading: { gap: 8 },
		title: { ...Type.largeTitle, color: color.Text },
		subtitle: { ...Type.body, color: color.TextSecondary },
		stack: { gap: 16 }
	});
