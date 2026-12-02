import BottomSheet from '@/components/bottomsheet/bottom-sheet';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { AskSource, Source } from '@/utils/file-helper';
import { CameraIcon, FileTextIcon, ImageIcon } from 'phosphor-react-native';
import { useCallback, useRef, useState } from 'react';

type Asking = { files: boolean; title: string };

/**
 * The "where from?" prompt for photos and papers. Render `sheet` inside the screen or sheet that
 * asks: a sheet opened from inside another sheet is only shown when it sits in that sheet's tree.
 */
export default function useSourcePrompt() {
	const [asking, setAsking] = useState<Asking | null>(null);
	const answer = useRef<((source: Source | null) => void) | null>(null);

	const ask: AskSource = useCallback(
		(files, title) =>
			new Promise<Source | null>((resolve) => {
				answer.current = resolve;
				setAsking({ files, title });
			}),
		[]
	);

	const finish = (source: Source | null) => {
		answer.current?.(source);
		answer.current = null;
		setAsking(null);
	};

	const sheet = (
		<BottomSheet
			visible={asking !== null}
			title={asking?.title ?? 'Add'}
			onClose={() => finish(null)}
		>
			<ListGroup>
				<ListRow title="Take a photo" icon={CameraIcon} onPress={() => finish('camera')} />
				<ListRow
					title="Choose from your photos"
					icon={ImageIcon}
					onPress={() => finish('library')}
				/>
				{asking?.files ? (
					<ListRow title="Choose a file" icon={FileTextIcon} onPress={() => finish('file')} />
				) : null}
			</ListGroup>
		</BottomSheet>
	);

	return { ask, sheet };
}
