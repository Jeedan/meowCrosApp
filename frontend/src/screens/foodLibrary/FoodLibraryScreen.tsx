import EmptyState from "@/components/EmptyState";
import FoodLibraryList from "@/components/foodLibrary/FoodLibraryList";
import FoodLoading from "@/components/foodLibrary/FoodLoading";
import ConfirmDeleteModal from "@/components/modals/ConfirmDeleteModal";
import useDeleteFood from "@/hooks/foods/useDeleteFood";
import useFoods from "@/hooks/foods/useFoods";
import { globalStyles, spacing } from "@/styles/global";
import { useCallback, useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

export default function FoodLibraryScreen() {
	const {
		foods,
		isLoading: isFoodLoading,
		isError: isFoodError,
		error: foodError,
	} = useFoods();
	const removeFood = useDeleteFood();

	// data from tanstack can be undefined if it is we send an empty array.
	const foodLibrary = foods;
	const isEmpty = foodLibrary.length === 0;

	// modal code
	const [pendingDelete, setPendingDelete] = useState<{
		foodId: string;
	} | null>(null);

	// necessary for handling who swiped
	const openSwipeRowId = useSharedValue<string | null>(null);

	const requestDelete = useCallback(
		(foodId: string) => {
			console.log("requestDelete Food Item:", foodId);

			removeFood.reset();
			setPendingDelete({ foodId });
		},
		[removeFood],
	);

	const dismissDelete = useCallback(() => {
		if (removeFood.isPending) return;
		setPendingDelete(null);
	}, [removeFood.isPending]);

	const confirmDelete = useCallback(async () => {
		if (!pendingDelete) return;
		try {
			await removeFood.mutateAsync(pendingDelete.foodId);
			setPendingDelete(null);
		} catch {}
	}, [pendingDelete, removeFood]);

	useEffect(() => {
		if (!isFoodError) return;
		Toast.show({
			type: "error",
			text1: "Failed fetching Food data",
			text2:
				foodError?.message ??
				"Something went wrong fetching the food library",
			position: "bottom",
			bottomOffset: 80,
			animationConfig: { type: "spring", friction: 6, tension: 40 },
		});
	}, [isFoodError, foodError]);

	if (isFoodLoading) {
		return <FoodLoading />;
	}

	if (isEmpty) {
		return (
			<View style={styles.emptyContainer}>
				<EmptyState label="Tap + to Add a Food entry to the Library" />
			</View>
		);
	}
	return (
		<>
			<SafeAreaView style={globalStyles.scrollContainer} edges={["top"]}>
				<ScrollView
					contentContainerStyle={globalStyles.scrollContent}
					showsVerticalScrollIndicator={false}
				>
					<Text style={[globalStyles.title, styles.title]}>
						Food Library
					</Text>

					<FoodLibraryList
						foodLibrary={foodLibrary}
						onRequestDelete={requestDelete}
						openSwipeRowId={openSwipeRowId}
					/>
				</ScrollView>
			</SafeAreaView>
			<ConfirmDeleteModal
				visible={pendingDelete !== null}
				onConfirm={confirmDelete}
				onDismiss={dismissDelete}
				disableButton={removeFood.isPending}
				modalText="Do you want to delete the entry?"
				errorMessage={removeFood.error?.message}
			/>
		</>
	);
}

const styles = StyleSheet.create({
	title: {
		marginBottom: spacing.xl,
	},

	emptyContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
});
