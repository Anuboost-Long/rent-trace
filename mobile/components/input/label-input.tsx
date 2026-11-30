import Touchable from '@/components/button/touchable';
import FieldError from '@/components/common/field-error';
import { MinTouch, Radius } from '@/constants/dimension';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { Eye, EyeSlash } from 'phosphor-react-native';
import { useState } from 'react';
import {
	KeyboardTypeOptions,
	StyleSheet,
	Text,
	TextInput,
	TextInputProps,
	View
} from 'react-native';

type LabelInputProp = {
	label: string;
	value: string;
	onChangeText: (value: string) => void;
	errorMessage?: string;
	helperText?: string;
	isPassword?: boolean;
	isRequired?: boolean;
	isMultiline?: boolean;
	editable?: boolean;
	keyboardType?: KeyboardTypeOptions;
	autoComplete?: TextInputProps['autoComplete'];
	textContentType?: TextInputProps['textContentType'];
	returnKeyType?: TextInputProps['returnKeyType'];
	autoCapitalize?: TextInputProps['autoCapitalize'];
	maxLength?: number;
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
	isMultiline = false,
	editable = true,
	keyboardType = 'default',
	autoComplete,
	textContentType,
	returnKeyType,
	autoCapitalize = 'none',
	maxLength,
	onSubmitEditing,
	autoFocus
}: Readonly<LabelInputProp>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const [hidden, setHidden] = useState(true);
	const [focused, setFocused] = useState(false);
	const Glyph = hidden ? Eye : EyeSlash;

	return (
		<View>
			<Text style={themeStyle.label}>
				{label}
				{isRequired ? <Text style={themeStyle.required}> *</Text> : null}
			</Text>
			<View
				style={[
					themeStyle.field,
					isMultiline && themeStyle.multiline,
					focused && themeStyle.focused,
					Boolean(errorMessage) && themeStyle.invalid
				]}
			>
				<TextInput
					style={[themeStyle.input, isMultiline && themeStyle.inputMultiline]}
					value={value}
					onChangeText={onChangeText}
					editable={editable}
					autoFocus={autoFocus}
					multiline={isMultiline}
					maxLength={maxLength}
					keyboardType={keyboardType}
					autoCapitalize={autoCapitalize}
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
					<Touchable
						accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
						onPress={() => setHidden((prev) => !prev)}
						style={themeStyle.toggle}
					>
						<Glyph size={22} color={theme.colors.TextSecondary} />
					</Touchable>
				) : null}
			</View>
			{helperText && !errorMessage ? <Text style={themeStyle.helper}>{helperText}</Text> : null}
			<FieldError message={errorMessage} />
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		label: { ...Type.callout, fontWeight: '500', color: color.Text, marginBottom: 8 },
		required: { color: color.Danger },
		field: {
			minHeight: MinTouch + 4,
			flexDirection: 'row',
			alignItems: 'center',
			backgroundColor: color.Surface,
			borderRadius: Radius.control,
			borderWidth: 1,
			borderColor: color.Border,
			paddingLeft: 16
		},
		multiline: { alignItems: 'flex-start', minHeight: 120 },
		focused: { borderColor: color.Primary, borderWidth: 2, paddingLeft: 15 },
		invalid: { borderColor: color.Danger },
		input: { ...Type.body, flex: 1, color: color.Text, paddingVertical: 14 },
		inputMultiline: { minHeight: 100, textAlignVertical: 'top', paddingTop: 14 },
		toggle: { width: MinTouch, height: MinTouch, alignItems: 'center', justifyContent: 'center' },
		helper: { ...Type.footnote, color: color.TextSecondary, marginTop: 6 }
	});
