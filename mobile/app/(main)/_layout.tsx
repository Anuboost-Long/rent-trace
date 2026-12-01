import Header from '@/components/header/header';
import { ScreenName } from '@/constants/screen';
import { PushTransition } from '@/constants/transition';
import useTheme from '@/core/theme/theme-context';
import { Stack } from 'expo-router';

export default function MainLayout() {
	const theme = useTheme();
	return (
		<Stack
			screenOptions={{
				header: (props) => (
					<Header title={props.options.title} overlay={Boolean(props.options.headerTransparent)} />
				),
				...PushTransition,
				contentStyle: { backgroundColor: theme.colors.Background }
			}}
		>
			<Stack.Screen
				name={ScreenName.Main.listing_screen}
				options={{ title: 'Rental', headerTransparent: true }}
			/>
			<Stack.Screen
				name={ScreenName.Main.tenancy_screen}
				options={{ title: 'Tenancy', headerTransparent: true }}
			/>
			<Stack.Screen
				name={ScreenName.Main.notifications_screen}
				options={{ title: 'Notifications' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.edit_profile_screen}
				options={{ title: 'Your details' }}
			/>
			<Stack.Screen name={ScreenName.Main.settings_screen} options={{ title: 'Settings' }} />
			<Stack.Screen name={ScreenName.Main.about_screen} options={{ title: 'About' }} />
			<Stack.Screen name={ScreenName.Main.legal_screen} options={{ title: '' }} />
			<Stack.Screen
				name={ScreenName.Main.change_password_screen}
				options={{ title: 'Change password' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.invitation_accept_screen}
				options={{ title: 'Invitation' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.requests_screen}
				options={{ title: 'Contact requests' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.property_screen}
				options={{ title: 'Property', headerTransparent: true }}
			/>
			<Stack.Screen
				name={ScreenName.Main.property_new_screen}
				options={{ title: 'New property' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.property_edit_screen}
				options={{ title: 'Edit property' }}
			/>
			<Stack.Screen name={ScreenName.Main.tenancy_new_screen} options={{ title: 'New tenancy' }} />
			<Stack.Screen
				name={ScreenName.Main.tenancy_edit_screen}
				options={{ title: 'Edit tenancy' }}
			/>
			<Stack.Screen name={ScreenName.Main.tenancies_screen} options={{ title: 'Tenancies' }} />
			<Stack.Screen
				name={ScreenName.Main.landlord_tenancy_screen}
				options={{ title: 'Tenancy', headerTransparent: true }}
			/>
			<Stack.Screen
				name={ScreenName.Main.landlord_requests_screen}
				options={{ title: 'Contact requests' }}
			/>
			<Stack.Screen
				name={ScreenName.Main.provider_new_screen}
				options={{ title: 'New tradesperson' }}
			/>
			<Stack.Screen name={ScreenName.Main.provider_screen} options={{ title: 'Tradesperson' }} />
			<Stack.Screen name={ScreenName.Main.providers_screen} options={{ title: 'Tradespeople' }} />
			<Stack.Screen
				name={ScreenName.Main.portfolio_screen}
				options={{ title: 'Portfolio report' }}
			/>
		</Stack>
	);
}
