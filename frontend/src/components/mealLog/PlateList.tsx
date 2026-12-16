import { colors, icons, radius, spacing } from "@/styles/global";
import { ScrollView, StyleSheet, View } from "react-native";
import FormInput from "../forms/FormInput";
import { Ionicons } from "@expo/vector-icons";
import { Control, UseFieldArrayRemove } from "react-hook-form";
import PlateListItem from "./PlateListItem";
import { AddMealForm, PlateFormItem } from "@/types/AddMealForm";
import ConfirmDeleteModal from "../modals/ConfirmDeleteModal";
import { useCallback, useState } from "react";
import { useSharedValue } from "react-native-reanimated";
import SharedSwipeRow from "../gestures/SharedSwipeRow";
import { calculateCaloriesFromServing } from "@/utils/calorieCalculator";

type PlateListProps = {
	fields: Record<"id", string>[];
	control: Control<AddMealForm>;
	watchedFieldArray: PlateFormItem[];
	remove: UseFieldArrayRemove;
};

export default function PlateList({
	fields,
	watchedFieldArray,
	control,
	remove,
}: PlateListProps) {
	// modal code
	const [pendingDelete, setPendingDelete] = useState<{
		plateId: number;
	} | null>(null);

	const requestDelete = useCallback((plateId: number) => {
		setPendingDelete({ plateId });
	}, []);

	const dismissDelete = useCallback(() => {
		setPendingDelete(null);
	}, []);

	const confirmDelete = useCallback(() => {
		if (!pendingDelete) return;

		remove(pendingDelete.plateId);
		setPendingDelete(null);
	}, [pendingDelete, remove]);

	const openSwipeRowId = useSharedValue<string | null>(null);
	console.log({
		fieldsLength: fields.length,
		watchedLength: watchedFieldArray?.length,
		fields: fields.map((field) => field.id),
		watched: watchedFieldArray,
	});
	return (
		<>
			<ScrollView
				style={{ flex: 1 }}
				contentContainerStyle={styles.plateContainer}
			>
				{fields.map((field, index) => {
					const item = watchedFieldArray?.[index];
					if (!item) return null;
					const kcal = calculateCaloriesFromServing(
						item.gramsServed,
						item,
					);

					const displayKcal = isNaN(kcal) ? 0 : kcal;
					return (
						<SharedSwipeRow
							rowId={fields[index].id}
							onDeletePress={() => requestDelete(index)}
							openSwipeRowId={openSwipeRowId}
							key={fields[index].id}
						>
							<View style={styles.cardRowContainer}>
								{/* icon */}
								<View style={styles.left}>
									<Ionicons
										name="fish-outline"
										size={icons.lg}
										color={colors.text}
									></Ionicons>
								</View>

								{/* Card */}
								<PlateListItem
									index={index}
									watchedFieldArray={watchedFieldArray}
									displayKcal={displayKcal}
								/>

								{/* Input */}
								<View style={styles.right}>
									<FormInput
										fieldContainerStyle={
											styles.gramInputContainer
										}
										control={control}
										name={`plateItems.${index}.gramsServed`}
										// name={`plateArray.${index}.gramsServed`}
										placeholder="serving in grams"
										key={fields[index].id}
										keyboardType="numeric"
									/>
								</View>
							</View>
						</SharedSwipeRow>
					);
				})}
			</ScrollView>

			<ConfirmDeleteModal
				visible={pendingDelete !== null}
				onConfirm={confirmDelete}
				onDismiss={dismissDelete}
				modalText="Do you want to delete the entry?"
			/>
		</>
	);
}

const styles = StyleSheet.create({
	plateContainer: {
		alignItems: "stretch",
	},

	cardRowContainer: {
		backgroundColor: colors.cardBackground,
		width: "100%",
		flexDirection: "row",
		justifyContent: "center",
		alignItems: "center",
		paddingVertical: spacing.md,
		paddingHorizontal: spacing.lg,
		borderRadius: radius.lg,
		gap: spacing.sm,
	},

	left: {
		flex: 1,
		flexShrink: 0,
		justifyContent: "center",
		alignItems: "center",
	},

	right: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},

	gramInputContainer: {
		paddingHorizontal: spacing.xxs,
		marginBottom: spacing.none,
	},

	deleteButton: {
		backgroundColor: colors.alert,
		marginTop: spacing.none,
		paddingVertical: spacing.md,
		paddingHorizontal: spacing.md,
		borderRadius: radius.lg,
	},
});
