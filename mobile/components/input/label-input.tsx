import FieldError from '@/components/common/field-error';
import { MinTouch, Radius } from '@/constants/dimension';
import { Font } from '@/constants/font';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Eye, EyeSlash } from 'phosphor-react-native';
import { useState } from 'react';
import {
	KeyboardTypeOptions,
	Pressable,
	StyleSheet,
	Text,
	TextInput,
	TextInputProps,
	View
} from 'react-native';
import { ms } from 'react-native-size-matters';

type LabelInputProp = {
	label: string;
	value: string;
	onChangeText: (value: string) => void;
	errorMessage?: string;
	helperText?: string;
	isPassword?: boolean;
	isRequired?: boolean;
	editable?: boolean;
	keyboardType?: KeyboardTypeOptions;
	autoComplete?: TextInputProps['autoComplete'];
	textContentType?: TextInputProps['textContentType'];
	returnKeyType?: TextInputProps['returnKeyType'];
	onSubmitEditing?: () => void;
	autoFocus?: boolean;
};

export default function LabelInput({
	label,
	value,
	onChangeText,
	errorMessage,
	helperText,
	isPassword = false,
	isRequired = false,
	editable = true,
	keyboardType = 'default',
	autoComplete,
	textContentType,
	returnKeyType,
	onSubmitEditing,
	autoFocus
}: Readonly<LabelInputProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [hidden, setHidden] = useState(true);
	const [focused, setFocused] = useState(false);
	const Icon = hidden ? Eye : EyeSlash;

	return (
		<View>
			<Text style={themeStyle.label}>
				{label}
				{isRequired ? <Text style={themeStyle.required}> *</Text> : null}
			</Text>
			<View
				style={[
					themeStyle.field,
					focused && themeStyle.focused,
					Boolean(errorMessage) && themeStyle.invalid
				]}
			>
				<TextInput
					style={themeStyle.input}
					value={value}
					onChangeText={onChangeText}
					editable={editable}
					autoFocus={autoFocus}
					keyboardType={keyboardType}
					autoCapitalize="none"
					autoCorrect={false}
					autoComplete={autoComplete}
					textContentType={textContentType}
					returnKeyType={returnKeyType}
					onSubmitEditing={onSubmitEditing}
					secureTextEntry={isPassword && hidden}
					cursorColor={theme.colors.Primary}
					selectionColor={theme.colors.Primary}
					onFocus={() => setFocused(true)}
					onBlur={() => setFocused(false)}
					accessibilityLabel={label}
				/>
				{isPassword ? (
					<Pressable
						accessibilityRole="button"
						accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
						hitSlop={8}
						onPress={() => setHidden((prev) => !prev)}
						style={themeStyle.toggle}
					>
						<Icon size={ms(20)} color={theme.colors.TextSecondary} />
					</Pressable>
				) : null}
			</View>
			{helperText && !errorMessage ? <Text style={themeStyle.helper}>{helperText}</Text> : null}
			<FieldError message={errorMessage} />
		</View>
	);
}

const styles = (color: ThemeColors, font: Font) =>
	StyleSheet.create({
		label: {
			...font.medium,
			color: color.Text,
			fontSize: ms(14),
			marginBottom: ms(8)
		},
		required: { color: color.Danger },
		field: {
			minHeight: MinTouch,
			flexDirection: 'row',
			alignItems: 'center',
			backgroundColor: color.Surface,
			borderRadius: Radius.control,
			borderWidth: 1,
			borderColor: color.Border,
			paddingLeft: ms(14)
		},
		focused: { borderColor: color.Primary, borderWidth: 2, paddingLeft: ms(13) },
		invalid: { borderColor: color.Danger },
		input: {
			...font.regular,
			flex: 1,
			color: color.Text,
			fontSize: ms(16),
			paddingVertical: ms(12)
		},
		toggle: {
			width: MinTouch,
			height: MinTouch,
			alignItems: 'center',
			justifyContent: 'center'
		},
		helper: {
			...font.regular,
			color: color.TextTertiary,
			fontSize: ms(13),
			marginTop: ms(6)
		}
	});
