import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
			showToast(
				"error",
				"Failed to delete food",
				`${error.message ?? "Something went wrong."}`,
			);
		},
	});
	return mutation;
}
