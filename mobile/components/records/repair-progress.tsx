import { MaintenanceStatus } from '@/@types/records/type';
import { Type } from '@/constants/typography';
import { ThemeColors } from '@/core/theme/theme-types';
import useThemeStyle from '@/hooks/useThemeStyle';
import { CheckIcon } from 'phosphor-react-native';
import { StyleSheet, Text, View } from 'react-native';

const STEPS: { status: MaintenanceStatus; label: string }[] = [
	{ status: 'REPORTED', label: 'Reported' },
	{ status: 'ACKNOWLEDGED', label: 'Seen' },
	{ status: 'IN_PROGRESS', label: 'In progress' },
	{ status: 'CLOSED', label: 'Closed' }
];

/** Four steps from reported to closed, filled up to the repair's current step. */
export default function RepairProgress({ status }: Readonly<{ status: MaintenanceStatus }>) {
	const { themeStyle, theme } = useThemeStyle(styles);
	const reached = STEPS.findIndex((step) => step.status === status);

	return (
		<View style={themeStyle.row} accessibilityLabel={`Step ${reached + 1} of ${STEPS.length}`}>
			{STEPS.map((step, index) => {
				const done = index <= reached;
				return (
					<View key={step.status} style={themeStyle.step}>
						<View style={themeStyle.rail}>
							<View style={[themeStyle.line, index > 0 && done && themeStyle.lineDone]} />
							<View style={[themeStyle.dot, done && themeStyle.dotDone]}>
								{done ? <CheckIcon size={10} color={theme.colors.OnPrimary} weight="bold" /> : null}
							</View>
							<View
								style={[
									themeStyle.line,
									index < STEPS.length - 1 && index < reached && themeStyle.lineDone
								]}
							/>
						</View>
						<Text
							style={[themeStyle.label, index === reached && themeStyle.labelNow]}
							numberOfLines={1}
						>
							{step.label}
						</Text>
					</View>
				);
			})}
		</View>
	);
}

const styles = (color: ThemeColors) =>
	StyleSheet.create({
		row: { flexDirection: 'row' },
		step: { flex: 1, minWidth: 0, alignItems: 'center', gap: 6 },
		rail: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch' },
		line: { flex: 1, height: 2, backgroundColor: color.Border },
		lineDone: { backgroundColor: color.Primary },
		dot: {
			width: 18,
			height: 18,
			borderRadius: 9,
			borderWidth: 2,
			borderColor: color.Border,
			backgroundColor: color.Surface,
			alignItems: 'center',
			justifyContent: 'center'
		},
		dotDone: { borderColor: color.Primary, backgroundColor: color.Primary },
		label: { ...Type.footnote, color: color.TextTertiary },
		labelNow: { color: color.Text, fontWeight: '600' }
	});
