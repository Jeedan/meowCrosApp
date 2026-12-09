import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

async function deleteFood(foodId: string) {
	const url = `${endpoints.foods}/${foodId}`;
	const response = apiRequest(url, "DELETE");
	return response;
}

export default function useDeleteFood() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: deleteFood,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [queryKeys.foods] });
		},
		onError: (error) => {
			// Display a toast message
			Toast.show({
				type: "error",
				text1: "Failed to delete food",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});
	return mutation;
}
