import { PropertyFile } from '@/@types/landlord/type';
import { isException } from '@/api/api-helper';
import {
	handleDeletePropertyFile,
	handleUpdatePropertyFile,
	propertyFileUrl
} from '@/api/services/landlord/property-action';
import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import Button from '@/components/button/button';
import { Alert } from '@/components/common/alert';
import Banner from '@/components/common/banner';
import { Confirm } from '@/components/common/confirm';
import FileThumb from '@/components/common/file-thumb';
import LabelInput from '@/components/input/label-input';
import { ErrorMessage } from '@/utils/error-message-helper';
import { fileSize, openProtectedFile } from '@/utils/file-helper';
import { useState } from 'react';
import { View } from 'react-native';

type PropertyFileSheetProp = {
	propertyId: number;
	file: PropertyFile;
	onClose: () => void;
};

export default function PropertyFileSheet({
	propertyId,
	file,
	onClose
}: Readonly<PropertyFileSheetProp>) {
	const [caption, setCaption] = useState(file.caption ?? '');
	const [error, setError] = useState('');
	const isPhoto = file.kind === 'PHOTO';

	const run = async (action: Promise<unknown>) => {
		setError('');
		const result = await action;
		if (result && isException(result as never)) {
			setError(ErrorMessage(result as never).title);
			return false;
		}
		return true;
	};

	const open = async () => {
		try {
			await openProtectedFile(propertyFileUrl(propertyId, file), file.original_name);
		} catch {
			Alert.show('The file could not be opened', 'Check your connection and try again.');
		}
	};

	const remove = () =>
		Confirm.show({
			title: isPhoto ? 'Remove this photo?' : 'Remove this file?',
			message: 'It is taken off the property for good.',
			confirmLabel: 'Remove',
			tone: 'danger',
			onConfirm: async () => {
				if (await run(handleDeletePropertyFile(propertyId, file))) onClose();
			}
		});

	return (
		<BottomSheet
			visible
			title={file.original_name}
			onClose={onClose}
			footer={
				<View style={{ gap: 6 }}>
					<Button
						label="Save caption"
						disable={caption.trim() === (file.caption ?? '')}
						onPress={async () => {
							if (
								await run(
									handleUpdatePropertyFile(propertyId, file, {
										caption: caption.trim() || null
									})
								)
							)
								onClose();
						}}
					/>
					{isPhoto && !file.is_cover ? (
						<Button
							label="Make cover photo"
							variant="tonal"
							onPress={async () => {
								if (
									await run(
										handleUpdatePropertyFile(propertyId, file, {
											is_cover: true
										})
									)
								)
									onClose();
							}}
						/>
					) : null}
					<Button label="Open or share" variant="quiet" onPress={open} />
					<Button label="Remove" variant="danger" onPress={remove} />
				</View>
			}
		>
			{error ? <Banner title={error} /> : null}
			<FileThumb
				mimeType={file.mime_type}
				remoteUrl={propertyFileUrl(propertyId, file)}
				size={160}
			/>
			<LabelInput
				label="Caption (optional)"
				value={caption}
				onChangeText={setCaption}
				helperText={`${fileSize(file.size_bytes)}${file.is_cover ? ' · Cover photo' : ''}`}
			/>
		</BottomSheet>
	);
}
