import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function deleteFeeding(feedingId: string) {
	const url = `${endpoints.feedingLogs}/${feedingId}`;
	const response = apiRequest(url, "DELETE");
	return response;
}

export default function useDeleteFeeding() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: deleteFeeding,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: [queryKeys.feedingLogs],
			});
		},
		onError: (error) => {
			// Display a toast message
			showToast(
				"error",
				"Failed to delete feeding",
				`${error.message ?? "Something went wrong."}`,
			);
		},
	});
	return mutation;
}
