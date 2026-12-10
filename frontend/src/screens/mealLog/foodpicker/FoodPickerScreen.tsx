import Button from "@/components/Button";
import { useSelectedFood } from "@/store/store";
import { colors, globalStyles, spacing, typography } from "@/styles/global";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import FoodPickerItem from "./foodpickerItem";
import { SafeAreaView } from "react-native-safe-area-context";
import EmptyState from "@/components/EmptyState";
import { SelectedFoodItem } from "@/types/SelectedFood";
import { router } from "expo-router";
import useFoods from "@/hooks/foods/useFoods";
import FoodLoading from "@/components/foodLibrary/FoodLoading";
import Toast from "react-native-toast-message";

export default function FoodPickerScreen() {
	const {
		foods: foodLibrary,
		isLoading: isFoodLoading,
		isError: isFoodError,
		error: foodError,
	} = useFoods();

	const addSelectedFood = useSelectedFood((state) => state.addSelectedFood);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	useEffect(() => {
		if (!isFoodError) return;

		Toast.show({
			type: "error",
			text1: "Failed to fetch feedings",
			text2: foodError?.message ?? "Could not load feeding data.",
			position: "bottom",
			bottomOffset: 80,
			animationConfig: {
				type: "spring",
				friction: 6,
				tension: 40,
			},
		});
	}, [isFoodError, foodError]);

	const onPressHandler = (foodId: string) => {
		setSelectedId(foodId);
	};

	const onConfirmHandler = (foodId: string | null) => {
		if (!foodId) return;

		const food = foodLibrary.find((f) => f.id === foodId);
		if (!food) return;
		const selectedFoodItem: SelectedFoodItem = {
			foodId: food.id,
			name: food.name,
			brand: food.brand ?? undefined,
			ashPCT: food.ashPCT ?? undefined,
			foodType: food.foodType,
			proteinPCT: food.proteinPCT,
			fatPCT: food.fatPCT,
			fiberPCT: food.fiberPCT,
			moisturePCT: food.moisturePCT,
			servingSizeG: food.servingSizeG,
		};

		addSelectedFood(selectedFoodItem);

		router.back();
	};

	const isEmpty = !foodLibrary || foodLibrary.length === 0;

	// TODO: Replace with a proper UI
	if (isFoodLoading) {
		return <FoodLoading />;
	}

	if (isEmpty) {
		return (
			<View style={styles.emptyContainer}>
				<EmptyState label="Empty Food Library" />
				<Text style={styles.emptyText}>Go ahead and add a food</Text>
				<View>
					<Button onPress={() => router.navigate("/addfood")}>
						<Text style={styles.confirmText}>Add to Library</Text>
					</Button>
				</View>
			</View>
		);
	}

	return (
		<SafeAreaView style={globalStyles.scrollContainer} edges={["bottom"]}>
			<ScrollView
				contentContainerStyle={globalStyles.scrollContent}
				showsVerticalScrollIndicator={false}
			>
				<View style={styles.container}>
					{foodLibrary.map((foodItem) => (
						<FoodPickerItem
							onPress={onPressHandler}
							selectedId={selectedId}
							foodItem={foodItem}
							key={foodItem.id}
						/>
					))}
				</View>
			</ScrollView>

			{selectedId ? (
				<View style={styles.confirmButton}>
					<Button onPress={() => onConfirmHandler(selectedId)}>
						<Text style={styles.confirmText}>Add To Plate</Text>
					</Button>
				</View>
			) : null}
		</SafeAreaView>
	);
}
const styles = StyleSheet.create({
	emptyContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: colors.background,
		padding: spacing.xl,
	},

	emptyText: {
		fontSize: typography.body,
		color: colors.textSecondary,
	},

	container: {
		flex: 1,
		justifyContent: "flex-start",
		alignItems: "center",
		backgroundColor: colors.background,
	},

	confirmText: {
		fontSize: typography.body,
		color: colors.text,
	},

	confirmButton: {
		marginTop: spacing.none,
		position: "absolute",
		bottom: 60,
		right: 10,
	},
});
