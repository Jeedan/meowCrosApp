import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { FeedingLogResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

type DeletePlateParams = {
	feedingId: string;
	plateId: string;
	startDate: string;
};

async function deletePlate(params: DeletePlateParams) {
	const url = `${endpoints.feedingLogs}/${params.feedingId}/${params.plateId}`;
	const response = apiRequest(url, "DELETE");
	return response;
}

export default function useDeletePlate() {
	const queryClient = useQueryClient();
	const { data: session } = authClient.useSession();
	const userId = session?.user.id;

	const mutation = useMutation({
		mutationFn: deletePlate,
		onMutate: async (variables) => {
			const queryKey = [
				queryKeys.feedingLogs,
				userId,
				variables.startDate,
				undefined,
			];

			await queryClient.cancelQueries({ queryKey });

			// snapshot previous
			const previousFeedings =
				queryClient.getQueryData<FeedingLogResponse[]>(queryKey);

			if (previousFeedings) {
				const optimisticFeedings = previousFeedings
					.map((feeding) => {
						if (feeding.id !== variables.feedingId) {
							return feeding;
						}

						return {
							...feeding,
							plateItems: feeding.plateItems.filter(
								(item) => item.id !== variables.plateId,
							),
						};
					})
					.filter((feeding) => feeding.plateItems.length > 0);

				queryClient.setQueryData(queryKey, optimisticFeedings);
			}

			return { previousFeedings, queryKey };
		},
		onError: (error, variables, context) => {
			// Display a toast message
			showToast(
				"error",
				"Failed to delete plate",
				`${error.message ?? "Something went wrong."}`,
			);

			// rollback
			if (context?.previousFeedings) {
				queryClient.setQueryData(
					context.queryKey,
					context.previousFeedings,
				);
			}
		},
		onSettled: (data, error, variables, context) => {
			// refetch to sync with server
			if (context) {
				return queryClient.invalidateQueries({
					queryKey: context.queryKey,
				});
			}
		},
	});
	return mutation;
}
