import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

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
			Toast.show({
				type: "error",
				text1: "Failed to delete plate",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});
	return mutation;
}
