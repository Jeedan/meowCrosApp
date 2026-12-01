import Button from "@/components/Button";
import DateNavigation from "@/components/mealLog/DateNavigation";
import { colors, radius, spacing, typography } from "@/styles/global";
import { caloriesConsumedPerDay } from "@/utils/calorieCalculator";
import {
	daysAgo,
	formatDate,
	getDayKey,
	getRelativeDay,
} from "@/utils/dateUtils";
import { groupFeedingByHour } from "@/utils/groupFeedinglogs";
import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";

import MealsListRow, {
	type MealsListItem,
} from "@/components/mealLog/MealsListRow";
import ConfirmDeleteModal from "@/components/modals/ConfirmDeleteModal";
import { useSharedValue } from "react-native-reanimated";
import useDeletePlate from "@/hooks/feedingLogs/useDeletePlate";
import useFeedings from "@/hooks/feedingLogs/useFeedings";
import useCatProfile from "@/hooks/catProfile/useCatProfile";

export default function MealsLogScreen() {
	const deletePlateItem = useDeletePlate();
	const { cat: catProfile } = useCatProfile();

	const [dayCounter, setDayCounter] = useState(0);
	const currentDate = useMemo(() => daysAgo(dayCounter), [dayCounter]);
	const displayCurrentDay = formatDate(currentDate);
	const selectedDayKey = getDayKey(currentDate);

	const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

	const displayRelativeDay =
		dayCounter === 0 || dayCounter === 1 || dayCounter === -1;

	const {
		feedings: feedingLogs = [],
		// isLoading: isFeedingsLoading,
		isError: isFeedingError,
		error: feedingError,
	} = useFeedings({
		startDate: selectedDayKey,
		timezone,
	});

	const groupByHour = useMemo(() => {
		return groupFeedingByHour(feedingLogs);
	}, [feedingLogs]);

	// modal code
	const [pendingDelete, setPendingDelete] = useState<{
		feedingLogId: string;
		mealId: string;
	} | null>(null);

	const requestDelete = useCallback(
		(feedingLogId: string, mealId: string) => {
			setPendingDelete({ feedingLogId, mealId });
		},
		[],
	);

	const dismissDelete = useCallback(() => {
		setPendingDelete(null);
	}, []);

	const confirmDelete = useCallback(async () => {
		if (!pendingDelete) return;

		await deletePlateItem.mutateAsync({
			feedingId: pendingDelete.feedingLogId,
			plateId: pendingDelete.mealId,
		});

		setPendingDelete(null);
	}, [pendingDelete, deletePlateItem]);

	const navigateDayHandler = (n: number) => {
		//navigationStart.current = performance.now();
		setDayCounter((previousDayCounter) => previousDayCounter + n);
	};

	// HOURLY BUTTONS
	// create buttons corresponding to each hour of the day (00->23)
	// each hour will have respecting plateItems from todaysFeeding
	// that match the hour. (logged 14:27 -> belongs to 14:00)
	// empty hours just display their button, nothing special
	const hourlyBuckets = useMemo(() => {
		return Array.from({ length: 24 }, (_, i) => {
			const label = `${String(i).padStart(2, "0")}:00`;

			return {
				label,
				log: groupByHour[label] ?? [],
			};
		});
	}, [groupByHour]);

	// move this to a custom hook?
	const totalDailyCalories = catProfile?.dailyCalorieTarget ?? 0;
	const caloriesConsumed = caloriesConsumedPerDay(feedingLogs);
	const caloriesRemaining = totalDailyCalories - caloriesConsumed;

	// shared value for keeping track of what was swiped
	const openSwipeRowId = useSharedValue<string | null>(null);

	// convert meals into a list to work with Flatlist
	const listData = useMemo<MealsListItem[]>(() => {
		const items: MealsListItem[] = [
			{
				type: "summary",
				id: "calorie-summary",
				caloriesConsumed,
				caloriesRemaining,
				totalDailyCalories,
			},
		];

		// loop over hoursbucket then loop over hours.log
		// store the log for readability.
		for (const hour of hourlyBuckets) {
			const feeding = hour.log;
			const totalCalories = feeding.reduce(
				(total, log) =>
					total +
					log.plateItems.reduce(
						(plateTotal, meal) => plateTotal + meal.kcalCalculated,
						0,
					),
				0,
			);
			// every hour gets a button
			items.push({
				type: "hourButton",
				id: `hourButton-${hour.label}`,
				hour: hour.label,
				totalCalories,
				currentDate,
			});
			// add feedings
			for (const log of feeding) {
				// add plates if they have any
				for (const meal of log.plateItems) {
					items.push({
						type: "plate",
						id: `plate-${log.id}-${meal.id}`,
						meal,
						log,
					});
				}
			}
		}

		return items;
	}, [
		currentDate,
		hourlyBuckets,
		caloriesConsumed,
		caloriesRemaining,
		totalDailyCalories,
	]);

	const renderItem = useCallback(
		({ item }: { item: MealsListItem }) => (
			<MealsListRow
				item={item}
				onRequestDelete={requestDelete}
				openSwipeRowId={openSwipeRowId}
			/>
		),
		[requestDelete, openSwipeRowId],
	);

	// TODO: display error toast
	if (deletePlateItem.isError) {
		return (
			<View style={{ flex: 1, backgroundColor: colors.background }}>
				<Text style={styles.errorMessage}>
					Could not delete the plate item...
				</Text>
			</View>
		);
	}

	// TODO: Add skeleton loading UI
	// if (isFeedingsLoading || isCatLoading) {
	// 	return (
	// 		<View
	// 			style={[
	// 				{ flex: 1, justifyContent: "center", alignItems: "center" },
	// 			]}
	// 		>
	// 			<Text style={styles.loadingText}>Loading data...</Text>
	// 		</View>
	// 	);
	// }
	return (
		<>
			{/* Header 
					MEALS LOG                 HISTORY
			*/}
			<View style={styles.headerContainer}>
				<View style={styles.headerRow}>
					<View style={styles.headerItem}>
						{displayRelativeDay ? (
							<Text style={styles.title}>
								{getRelativeDay(dayCounter)}
							</Text>
						) : (
							<Text style={styles.title}>
								{displayCurrentDay}
							</Text>
						)}
					</View>

					<View style={styles.headerItem}>
						<Button
							style={styles.historyBtn}
							onPress={() => {
								console.log("navigating to /historyScreen");
								router.navigate(
									"/(app)/(tabs)/mealslog/history",
								);
							}}
						>
							<Text style={[styles.title, styles.history]}>
								History
							</Text>
						</Button>
					</View>
				</View>
			</View>

			{/* Meals */}
			<View style={styles.scrollContainer}>
				{/* TODO REPLACE WITH TOAST */}
				{isFeedingError && (
					<>
						<Text style={styles.errorMessage}>
							Could not load feeding logs.
						</Text>
						<Text style={styles.errorMessage}>
							{feedingError?.message}
						</Text>
					</>
				)}
				<FlatList
					initialNumToRender={4}
					maxToRenderPerBatch={4}
					windowSize={3}
					updateCellsBatchingPeriod={16}
					data={listData}
					// keyExtractor={(item, index) => `${item.type}-${index}`}
					keyExtractor={(item, index) => item.id}
					contentContainerStyle={styles.scrollContent}
					showsVerticalScrollIndicator={false}
					renderItem={renderItem}
					ListHeaderComponent={
						<>
							<DateNavigation
								currentDay={displayCurrentDay}
								displayRelativeDay={displayRelativeDay}
								dayCounter={dayCounter}
								onPress={navigateDayHandler}
							/>
						</>
					}
					stickyHeaderIndices={[1]}
				/>

				<ConfirmDeleteModal
					visible={pendingDelete !== null}
					onConfirm={confirmDelete}
					onDismiss={dismissDelete}
					modalText="Do you want to delete the entry?"
				/>
			</View>
		</>
	);
}

const styles = StyleSheet.create({
	headerContainer: {
		backgroundColor: colors.cardBackground,
		justifyContent: "flex-start",
		alignItems: "center",
		paddingTop: spacing.xl,
	},

	headerRow: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "center",
		gap: spacing.xl,
		paddingHorizontal: spacing.lg,
		paddingVertical: spacing.md,
	},

	headerItem: {
		justifyContent: "center",
		alignItems: "center",
	},

	historyBtn: {
		backgroundColor: colors.background,
		marginTop: spacing.none,
		borderColor: colors.text,
		borderWidth: 0.5,
		borderRadius: radius.lg,
		paddingVertical: spacing.sm,
		paddingHorizontal: spacing.sm,
	},

	title: {
		fontSize: typography.titleLarge,
		fontWeight: "600",
		color: colors.text,
	},

	history: {
		fontSize: typography.bodyLarge,
		fontWeight: "400",
	},

	container: {
		justifyContent: "flex-start",
		alignItems: "center",
		paddingHorizontal: spacing.xl,
	},

	scrollContainer: {
		flex: 1,
		backgroundColor: colors.background,
	},

	scrollContent: {
		flexGrow: 1,
		paddingBottom: spacing.xl,
	},

	pickButton: {
		borderRadius: radius.xl,
	},

	textColor: {
		color: colors.text,
	},

	errorMessage: {
		fontSize: typography.caption,
		color: colors.alert,
	},

	loadingText: {
		color: colors.text,
		fontSize: typography.body,
	},
});
