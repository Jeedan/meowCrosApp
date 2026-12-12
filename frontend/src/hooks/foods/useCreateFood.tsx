import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { FoodInput, FoodResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
			showToast(
				"success",
				"Successfully created food",
				`Successfully created and added food to library`,
			);
			// Invalidate and refetch
			queryClient.invalidateQueries({ queryKey: [queryKeys.foods] });
		},
		onError: (error) => {
			// Display a toast message
			showToast(
				"error",
				"Failed to create food",
				`${error.message ?? "Something went wrong."}`,
			);
		},
	});

	return mutation;
}
