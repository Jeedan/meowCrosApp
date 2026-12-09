import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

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
			Toast.show({
				type: "error",
				text1: "Failed to delete feeding",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});
	return mutation;
}
