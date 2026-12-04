import Button from '@/components/button/button';
import FileThumb from '@/components/common/file-thumb';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { PickedFile } from '@/utils/file-helper';
import { PaperclipIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

type AttachmentFieldProp = {
	label: string;
	files: PickedFile[];
	onAdd: () => void | Promise<unknown>;
	onRemove: (index: number) => void;
	addLabel: string;
	helperText?: string;
	errorMessage?: string;
	photos?: boolean;
	/** The most files this field can hold. */
	max?: number;
};

export default function AttachmentField({
	label,
	files,
	onAdd,
	onRemove,
	addLabel,
	helperText,
	errorMessage,
	photos = false,
	max
}: Readonly<AttachmentFieldProp>) {
	const { themeStyle } = useThemeStyle(styles);
	const full = max !== undefined && files.length >= max;
	return (
		<View style={themeStyle.field}>
			<Text style={themeStyle.label}>
				{label}
				{max === undefined ? '' : ` · ${files.length} of ${max}`}
			</Text>
			{files.length > 0 ? (
				<ListGroup>
					{files.map((file, index) => (
						<ListRow
							key={`${file.uri}-${index}`}
							leading={<FileThumb mimeType={file.mimeType} localUri={file.uri} />}
							title={file.name}
							titleLines={1}
							trailing={
								<Button
									label="Remove"
									variant="quiet"
									buttonStyle={themeStyle.small}
									onPress={() => onRemove(index)}
								/>
							}
						/>
					))}
				</ListGroup>
			) : null}
			<Button
				label={full ? `Limit of ${max} reached` : addLabel}
				variant="tonal"
				icon={PaperclipIcon}
				disable={full}
				onPress={onAdd}
			/>
			{errorMessage ? <Text style={themeStyle.error}>{errorMessage}</Text> : null}
			{helperText && !errorMessage ? <Text style={themeStyle.helper}>{helperText}</Text> : null}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		field: { gap: 8 },
		label: { ...Type.footnote, color: color.TextSecondary },
		helper: { ...Type.footnote, color: color.TextTertiary },
		error: { ...Type.footnote, color: color.Danger },
		small: { height: 36, paddingHorizontal: 12 }
	});
