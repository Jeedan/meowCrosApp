import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { CatProfileInput, CatProfileResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

async function createCat(data: CatProfileInput) {
	return await apiRequest<CatProfileResponse>(endpoints.cats, "POST", data);
}

export default function useCreateCatProfile() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationKey: [queryKeys.catProfile],
		mutationFn: createCat,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [queryKeys.catProfile] });
		},
		onError: (error) => {
			// Display a toast message
			Toast.show({
				type: "error",
				text1: "Failed to create cat profile",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});

	return mutation;
}
