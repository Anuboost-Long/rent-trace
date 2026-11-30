import Button from '@/components/button/button';
import EmptyState from '@/components/common/empty-state';
import { NavigationHelper } from '@/utils/navigation-helper';
import { Icon, SignIn } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

type LoginGateProp = {
	title: string;
	message: string;
	icon?: Icon;
};

/** Shown in place of a screen that needs an account; the tab bar stays so people can keep browsing. */
export default function LoginGate({ title, message, icon = SignIn }: Readonly<LoginGateProp>) {
	return (
		<View style={styles.box}>
			<EmptyState title={title} message={message} icon={icon} />
			<Button label="Log in" onPress={() => NavigationHelper.login()} />
			<Button label="Create an account" variant="tonal" onPress={() => NavigationHelper.signUp()} />
		</View>
	);
}

const styles = StyleSheet.create({ box: { gap: 12 } });
