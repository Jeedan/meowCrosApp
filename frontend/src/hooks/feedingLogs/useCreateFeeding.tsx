import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { FeedingLogInput, FeedingLogResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
	});
	return mutation;
}
