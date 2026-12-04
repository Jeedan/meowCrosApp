import { createDayHistory, DayHistory } from "@/utils/meals/dayHistory";
import { colors, spacing, typography } from "@/styles/global";
import { StyleSheet, Text, View } from "react-native";
import HistoryBarChart from "./history/HistoryChart";
import useFeedings from "@/hooks/feedingLogs/useFeedings";
import useCatProfile from "@/hooks/catProfile/useCatProfile";
import { daysAgo, getDayKey } from "@/utils/dateUtils";

// TODO: update to use backend feedinglogs
export default function HistoryScreen() {
	const { cat: catProfile } = useCatProfile();

	// always do n-1 because it starts at 0
	const NUMBER_OF_DAYS = 7;
	const dayCount = NUMBER_OF_DAYS - 1;
	// startDate will be how far to go back
	// endDate will be today
	const today = new Date();
	const pastDay = daysAgo(dayCount);

	const startDayKey = getDayKey(pastDay);
	const endDayKey = getDayKey(today);

	// TODO: isLoading and isError
	const { feedings: feedingLog } = useFeedings({
		startDate: startDayKey,
		endDate: endDayKey,
	});

	// get feedinglog from zustand
	// get 7 dayHistory and pass it feedinglog
	const dayHistory = createDayHistory(feedingLog, NUMBER_OF_DAYS);
	const calorieTarget = catProfile?.dailyCalorieTarget ?? 0;
	const daysOnTarget = countDaysOnTarget(dayHistory, calorieTarget);
	const dateRangeDisplay = formatDateRange(dayHistory);
	const averageCaloriesHistory = calculateAverageCalories(dayHistory);

	function countDaysOnTarget(
		dayHistory: DayHistory[],
		target: number,
	): number {
		if (target <= 0) return 0;
		const leeWay = 0.1 * target;
		const upperBounds = target + leeWay;
		const lowerBounds = target - leeWay;
		const numberOfDays = dayHistory.length;
		let daysOnTarget = 0;

		for (let i = 0; i < numberOfDays; i++) {
			const currentDay = dayHistory[i];
			if (
				currentDay.consumed > upperBounds ||
				currentDay.consumed < lowerBounds
			) {
				continue;
			}

			daysOnTarget += 1;
			// console.log(
			// 	`calorie on target: `,
			// 	new Date(currentDay.date).toLocaleDateString(undefined, {
			// 		dateStyle: "medium",
			// 	}),
			// );
		}
		return daysOnTarget;
	}
	// TODO: Probably move into its own file? but what file...
	// display the date range of the current visible bars
	// example: Sept 17-24, 2026  or Sept 28 - Oct 5, 2026
	// instead of dayHistory we can also pass a startDate and endDate numbers;
	function formatDateRange(dayHistory: DayHistory[]): string {
		if (dayHistory.length <= 0) {
			return new Date().toLocaleDateString(undefined, {
				dateStyle: "medium",
			});
		}

		const startDate = new Date(dayHistory[0].date);
		const endDate = new Date(dayHistory[dayHistory.length - 1].date);

		const firstMonth = startDate.toLocaleDateString("en-GB", {
			month: "short",
		});
		const endMonth = endDate.toLocaleDateString("en-GB", {
			month: "short",
		});

		if (firstMonth === endMonth) {
			return `${firstMonth} ${startDate.getDate()} - ${endDate.getDate()}, ${startDate.getFullYear()}`;
		}

		return `${firstMonth} ${startDate.getDate()} - ${endMonth} ${endDate.getDate()}, ${startDate.getFullYear()}`;
	}

	// TODO: refactor into another file during polish phase
	function calculateAverageCalories(dayHistory: DayHistory[]): number {
		if (dayHistory.length <= 0) {
			return 0;
		}

		let sum = 0;
		for (const day of dayHistory) {
			sum += day.consumed;
		}

		const average = Math.round(sum / dayHistory.length);

		return average;
	}

	return (
		<View style={styles.container}>
			<Text style={styles.title}>{dateRangeDisplay}</Text>
			<Text style={styles.summary}>
				Average calories:{" "}
				<Text style={styles.summaryValue}>
					{averageCaloriesHistory}
				</Text>
			</Text>
			{/* chart container */}
			<HistoryBarChart data={dayHistory} targetCalories={calorieTarget} />

			<Text style={styles.summary}>
				{daysOnTarget} of {NUMBER_OF_DAYS} days on target
			</Text>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		alignItems: "center",
		backgroundColor: colors.background,
		paddingTop: spacing.huge,
	},

	title: {
		fontSize: typography.titleLarge,
		fontWeight: "600",
		color: colors.text,
		marginBottom: spacing.xl,
	},

	summary: {
		marginTop: spacing.md,
		fontSize: typography.body,
		color: colors.text,
	},

	summaryValue: {
		fontWeight: "bold",
	},
});
