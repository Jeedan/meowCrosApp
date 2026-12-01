import {
	colors,
	dotSeparator,
	icons,
	radius,
	spacing,
	typography,
} from "@/styles/global";
import { StyleSheet, Text, View } from "react-native";

import SharedSwipeRow from "../gestures/SharedSwipeRow";
import React from "react";
import { SharedValue } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { FeedingLogResponse, PlateItemResponse } from "@shared/index";

type FeedingPlateItemProps = {
	meal: PlateItemResponse;
	log: FeedingLogResponse;
	onRequestDelete: (feedingLogId: string, mealId: string) => void;
	openSwipeRowId: SharedValue<string | null>;
};

type PlateContentProps = {
	meal: PlateItemResponse;
	log: FeedingLogResponse;
};

// size in pixels for css
const ICON_SIZE_PX = 44;

function PlateContent({ meal, log }: PlateContentProps) {
	// TODO: Replace with actual icons
	// const renderFoodIcon = () => {
	// 	if (meal.foodTypeSnapshot === "dry") {
	// 		return <DryFoodIcon size={icons.xl} color={colors.text} />;
	// 	}
	// 	return <WetFoodIcon size={icons.xl} color={colors.text} />;
	// };

	//	const displayTimeStamp = `logged ${log.loggedAt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

	const displayTimeStamp = `logged ${new Date(log.loggedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

	return (
		<View style={styles.card}>
			{/* Row: Icon - Name + subtitle for brand - Chevron icon for editing */}

			<View style={styles.header}>
				<View style={[styles.icon, styles.foodIcon]}>
					<Ionicons
						name="fish-outline"
						size={icons.md}
						color={colors.text}
					/>
				</View>
				<View style={styles.headerText}>
					<Text style={styles.foodName} numberOfLines={1}>
						{meal.foodNameSnapshot}
					</Text>
					<View style={styles.row}>
						<Text style={styles.subtitle} numberOfLines={1}>
							{meal.foodTypeSnapshot} food
						</Text>
						<Text style={styles.loggedAt}>{displayTimeStamp}</Text>
					</View>

					{/* Divider */}
					<View style={styles.divider} />

					{/* Serving and Last used */}
					<View style={styles.row}>
						<Text style={styles.gramsServed}>
							{meal.gramsServed}g {dotSeparator}
						</Text>
						<Text style={styles.nutritionValue}>
							{meal.kcalCalculated} kcal
						</Text>
					</View>

					{/* Serving and Last used */}
					{/* <View style={styles.footer}>
						<Text style={styles.loggedAt}>{displayTimeStamp}</Text>
					</View> */}
				</View>

				<View style={styles.icon}>
					<Ionicons
						name="chevron-forward"
						size={icons.md}
						color={colors.cardForeGround}
					/>
				</View>
			</View>
		</View>
	);
}

function FeedingPlateItem({
	meal,
	log,
	onRequestDelete,
	openSwipeRowId,
}: FeedingPlateItemProps) {
	return (
		<SharedSwipeRow
			rowId={meal.id}
			onDeletePress={() => onRequestDelete(log.id, meal.id)}
			openSwipeRowId={openSwipeRowId}
		>
			<PlateContent meal={meal} log={log} />
		</SharedSwipeRow>
	);
}

export default React.memo(FeedingPlateItem);

const styles = StyleSheet.create({
	swipeable: {
		width: 300,
	},

	icon: {
		width: ICON_SIZE_PX,
		height: ICON_SIZE_PX,
		borderRadius: radius.lg,
		alignItems: "center",
		justifyContent: "center",
		flexShrink: 0,
	},

	foodIcon: {
		backgroundColor: colors.cardForeGround,
		borderRadius: radius.lg,
	},

	card: {
		width: 300,
		minHeight: 72,
		padding: spacing.md,
		paddingBottom: spacing.sm,
		borderRadius: radius.lg,
		backgroundColor: colors.cardBackground,
		gap: spacing.sm,
	},

	header: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.md,
	},

	headerText: {
		flex: 1,
		minWidth: 0,
		flexShrink: 1,
	},

	foodName: {
		fontSize: typography.bodyLarge,
		fontWeight: "600",
		color: colors.text,
		flexShrink: 1,
	},

	subtitle: {
		fontSize: typography.label,
		color: colors.textSecondary,
		textTransform: "capitalize",
	},

	loggedAt: {
		fontSize: typography.caption,
		color: colors.textSecondary,
		fontWeight: "300",
	},

	row: {
		flexDirection: "row",
		alignItems: "center",
		gap: spacing.sm,
	},

	nutritionValue: {
		fontSize: typography.body,
		fontWeight: "600",
		color: colors.text,
	},

	gramsServed: {
		fontSize: typography.label,
		fontWeight: "400",
		color: colors.textSecondary,
	},

	deleteContainer: {
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		paddingLeft: spacing.md,
		gap: spacing.sm,
	},

	deleteButton: {
		backgroundColor: colors.alert,
		marginTop: spacing.none,
		paddingVertical: spacing.md,
		paddingHorizontal: spacing.md,
		borderRadius: radius.xl,
	},

	divider: {
		height: StyleSheet.hairlineWidth,
		backgroundColor: colors.cardForeGround,
		marginVertical: spacing.sm,
	},
});
