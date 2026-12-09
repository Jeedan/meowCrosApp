import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { FoodInput, FoodResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

async function createFood(food: FoodInput) {
	const response = await apiRequest<FoodResponse>(
		endpoints.foods,
		"POST",
		food,
	);

	return response;
}

export default function useCreateFood() {
	const queryClient = useQueryClient();
	const mutation = useMutation({
		mutationFn: createFood,
		onSuccess: () => {
			Toast.show({
				type: "success",
				text1: "Success",
				text2: "Added new food to the library",
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
			// Invalidate and refetch
			queryClient.invalidateQueries({ queryKey: [queryKeys.foods] });
		},
		onError: (error) => {
			// Display a toast message
			Toast.show({
				type: "error",
				text1: "Failed to create food",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});

	return mutation;
}
