import ListGroup from '@/components/common/list-group';
import ListRow from '@/components/common/list-row';
import { CheckCircleIcon, Icon } from 'phosphor-react-native';

export type AttentionItem = {
	icon: Icon;
	title: string;
	subtitle: string;
	count: number;
	onPress: () => void;
};

export default function AttentionList({ items }: Readonly<{ items: AttentionItem[] }>) {
	const waiting = items.filter((item) => item.count > 0);

	return (
		<ListGroup title="Needs your attention">
			{waiting.length === 0 ? (
				<ListRow
					icon={CheckCircleIcon}
					title="You're all caught up"
					subtitle="Nothing is waiting on you."
				/>
			) : (
				waiting.map((item) => (
					<ListRow
						key={item.title}
						icon={item.icon}
						title={item.title}
						subtitle={item.subtitle}
						value={String(item.count)}
						onPress={item.onPress}
					/>
				))
			)}
		</ListGroup>
	);
}
