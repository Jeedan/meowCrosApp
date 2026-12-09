import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { FeedingLogInput, FeedingLogResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

async function createFeeding(feeding: FeedingLogInput) {
	const response = await apiRequest<FeedingLogResponse>(
		endpoints.feedingLogs,
		"POST",
		feeding,
	);

	return response;
}

export default function useCreateFeeding() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationKey: [queryKeys.feedingLogs],
		mutationFn: createFeeding,
		onSuccess: () => {
			// Invalidate and refetch
			queryClient.invalidateQueries({
				queryKey: [queryKeys.feedingLogs],
			});
		},
		onError: (error) => {
			// Display a toast message
			Toast.show({
				type: "error",
				text1: "Failed to create feeding",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});
	return mutation;
}
