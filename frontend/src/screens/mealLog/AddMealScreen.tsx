import Button from "@/components/Button";
import EmptyPlateState from "@/components/mealLog/EmptyPlateState";
import PlateList from "@/components/mealLog/PlateList";
import useCreateFeeding from "@/hooks/feedingLogs/useCreateFeeding";
import { useSelectedFood } from "@/store/store";
import {
	colors,
	globalStyles,
	icons,
	radius,
	spacing,
	typography,
} from "@/styles/global";
import { AddMealForm, PlateFormItem } from "@/types/AddMealForm";
import { calculateCaloriesFromServing } from "@/utils/calorieCalculator";
import { daysAgo } from "@/utils/dateUtils";
import { Ionicons } from "@expo/vector-icons";
import { FeedingLogInput } from "@shared/index";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";

export default function AddMealScreen() {
	const selectedFood = useSelectedFood((state) => state.selectedFood);
	const clearSelectedFood = useSelectedFood(
		(state) => state.clearSelectedFood,
	);

	const createFeeding = useCreateFeeding();

	const { control, handleSubmit } = useForm<AddMealForm>({
		defaultValues: {
			plateItems: [],
		},
	});

	const { fields, append, remove } = useFieldArray({
		control,
		name: "plateItems",
	});

	const watchedFieldArray = useWatch({
		control,
		name: "plateItems",
	});

	const isEmptyPlate =
		watchedFieldArray === undefined || watchedFieldArray.length === 0;

	const onPressHandler = () => {
		router.push("/foodpicker");
	};

	const { loggedAt } = useLocalSearchParams<{ loggedAt?: string }>();
	const onConfirmHandler = async (data: AddMealForm) => {
		// construct a feedinglog object
		const parsedDate = loggedAt ? new Date(loggedAt) : daysAgo(0);
		const loggedDate = Number.isNaN(parsedDate.getTime())
			? daysAgo(0)
			: parsedDate;

		const feeding: FeedingLogInput = {
			loggedAt: loggedDate.toISOString(),
			plateItems: data.plateItems.map((item) => ({
				foodId: item.foodId,
				gramsServed: item.gramsServed,
			})),
		};

		const payload = await createFeeding.mutateAsync(feeding);
		console.log("created Feeding:", payload);
		router.navigate("/mealslog");
	};

	useEffect(() => {
		if (!selectedFood) return;

		append({
			foodId: selectedFood.foodId,
			name: selectedFood.name,
			brand: selectedFood.brand,
			ashPCT: selectedFood.ashPCT,
			foodType: selectedFood.foodType,
			proteinPCT: selectedFood.proteinPCT,
			fatPCT: selectedFood.fatPCT,
			fiberPCT: selectedFood.fiberPCT,
			moisturePCT: selectedFood.moisturePCT,
			servingSizeG: selectedFood.servingSizeG,
			gramsServed: selectedFood.servingSizeG,
		});
		clearSelectedFood();
	}, [selectedFood, append, clearSelectedFood]);

	const totalPlateCalories = !isEmptyPlate
		? watchedFieldArray.reduce((acc: number, item: PlateFormItem) => {
				const cals = calculateCaloriesFromServing(
					item.gramsServed,
					item,
				);
				const result = acc + cals;
				return isNaN(result) ? 0 : result;
			}, 0)
		: 0;

	useFocusEffect(
		useCallback(() => {
			// Do something when the screen is focused
			return () => {
				// Do something when the screen is unfocused
				// Useful for cleanup functions
				clearSelectedFood();
			};
		}, [clearSelectedFood]),
	);

	if (isEmptyPlate) {
		// empty plate container only show when watchedFieldArray is empty
		// show plate items pick foodand confirm button
		return <EmptyPlateState onPress={onPressHandler} />;
	}

	// TODO: display error toast
	if (createFeeding.isError) {
		return (
			<View style={{ flex: 1, backgroundColor: colors.background }}>
				<Text style={styles.errorMessage}>
					Could not create food...
				</Text>
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<View style={styles.content}>
				{/* Plate Header */}
				<Text style={[globalStyles.sectionTitle, styles.textColor]}>
					Your Plate
				</Text>

				<PlateList
					control={control}
					fields={fields}
					watchedFieldArray={watchedFieldArray}
					remove={remove}
				/>
				<View style={styles.caloriePreview}>
					<Text style={styles.calorieText}>Plate calories</Text>
					<Text style={styles.calorieText}>
						{totalPlateCalories}
						<Ionicons
							name="flame-sharp"
							size={icons.sm}
							color={colors.text}
						/>
					</Text>
				</View>
				<Button onPress={onPressHandler} style={styles.pickButton}>
					<Text style={styles.textColor}>Pick Food</Text>
				</Button>
				<View style={styles.confirmButton}>
					<Button
						onPress={handleSubmit(onConfirmHandler)}
						disabled={isEmptyPlate}
					>
						<Text style={styles.textColor}>Log Meal</Text>
					</Button>
				</View>
			</View>
		</View>
	);
}

const styles = StyleSheet.create({
	container: {
		flex: 1,
		justifyContent: "flex-start",
		backgroundColor: colors.background,
		paddingVertical: spacing.xl,
		paddingHorizontal: spacing.xl,
	},

	content: {
		flex: 1,
		width: "100%",
	},

	pickButton: {
		backgroundColor: colors.secondary,
		marginBottom: spacing.lg,
	},

	confirmButton: {
		borderRadius: radius.lg,
		marginBottom: spacing.huge,
	},

	textColor: {
		color: colors.text,
	},

	caloriePreview: {
		width: "100%",
		flexDirection: "row",
		justifyContent: "space-between",
		padding: spacing.xl,
		borderRadius: radius.lg,
		borderColor: colors.text,
		borderWidth: 0.1,
		backgroundColor: colors.background,
		marginBottom: spacing.lg,
	},

	calorieText: {
		color: colors.text,
		fontSize: typography.body,
		fontWeight: "600",
	},

	errorMessage: {
		fontSize: typography.caption,
		color: colors.alert,
	},
});
