import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function deletePlate(feedingId: string) {
	const url = `${endpoints.feedingLogs}/${feedingId}`;
	const response = apiRequest(url, "DELETE");
	return response;
}

export default function useDeletePlate() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationFn: deletePlate,
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: [queryKeys.feedingLogs],
			});
		},
	});
	return mutation;
}
