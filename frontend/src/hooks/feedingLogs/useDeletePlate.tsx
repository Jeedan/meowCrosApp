import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type DeletePlateParams = {
	feedingId: string;
	plateId: string;
};

async function deletePlate(params: DeletePlateParams) {
	const url = `${endpoints.feedingLogs}/${params.feedingId}/${params.plateId}`;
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
		onError: (error) => {
			// Display a toast message
			showToast(
				"error",
				"Failed to delete plate",
				`${error.message ?? "Something went wrong."}`,
			);
		},
	});
	return mutation;
}
