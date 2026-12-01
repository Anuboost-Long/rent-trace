import { EndPoints } from '@/api/api-config';
import { ApiService, isException } from '@/api/api-helper';
import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import LabelInput from '@/components/input/label-input';
import useTheme from '@/core/theme/theme-context';
import useDebounced from '@/hooks/useDebounced';
import { CheckCircleIcon, MagnifyingGlassIcon } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

export type Suburb = { suburb: string; postcode: string };

type SuburbFieldProp = {
	state: string;
	/** The suburb picked from the list, or empty while none is picked. */
	value: string;
	onPick: (suburb: Suburb) => void;
	onClear: () => void;
	errorMessage?: string;
};

type Found = { key: string; rows: Suburb[] };

/** Search the suburbs of a state and pick one. Give it `key={state}` so it starts fresh when the state changes. */
export default function SuburbField({
	state,
	value,
	onPick,
	onClear,
	errorMessage
}: Readonly<SuburbFieldProp>) {
	const theme = useTheme();
	const [query, setQuery] = useState(value);
	const [found, setFound] = useState<Found | null>(null);
	const settled = useDebounced(query.trim());
	const searchKey = `${state}|${settled}`;
	const searching = Boolean(state && settled && settled !== value);

	useEffect(() => {
		if (!searching) return;
		let current = true;
		void ApiService({
			url: EndPoints.locations_suburbs,
			params: { state, q: settled, limit: 6 }
		}).then((result) => {
			if (current) setFound({ key: searchKey, rows: isException(result) ? [] : result.data });
		});
		return () => {
			current = false;
		};
	}, [searching, state, settled, searchKey]);

	const answered = searching && found?.key === searchKey;
	const rows = answered ? found.rows : [];
	const noMatch = answered && rows.length === 0;

	return (
		<View style={{ gap: 8 }}>
			<LabelInput
				label="Suburb"
				value={query}
				onChangeText={(text) => {
					setQuery(text);
					if (value) onClear();
				}}
				editable={Boolean(state)}
				helperText={
					state
						? noMatch
							? 'No suburbs match in this state.'
							: undefined
						: 'Choose a state first.'
				}
				errorMessage={errorMessage}
				autoCapitalize="words"
				icon={MagnifyingGlassIcon}
				trailing={
					value ? (
						<CheckCircleIcon size={22} color={theme.colors.Success} weight="fill" />
					) : undefined
				}
			/>
			{rows.length > 0 ? (
				<ListGroup>
					{rows.map((row) => (
						<ListRow
							key={`${row.suburb}-${row.postcode}`}
							title={row.suburb}
							value={row.postcode}
							onPress={() => {
								setQuery(row.suburb);
								onPick(row);
							}}
						/>
					))}
				</ListGroup>
			) : null}
		</View>
	);
}
