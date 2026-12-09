import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { CatProfilePatch, CatProfileResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Toast from "react-native-toast-message";

export type UpdateCatVariables = {
	catId: string;
	data: CatProfilePatch;
};

async function updateCat({ catId, data }: UpdateCatVariables) {
	const url = `${endpoints.cats}/${catId}`;
	const response = await apiRequest<CatProfileResponse>(url, "PATCH", data);

	return response;
}

export default function useUpdateCatProfile() {
	const queryClient = useQueryClient();

	const mutation = useMutation({
		mutationKey: [queryKeys.catProfile],
		mutationFn: updateCat,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: [queryKeys.catProfile] });
		},
		onError: (error) => {
			// Display a toast message
			Toast.show({
				type: "error",
				text1: "Failed to update cat profile data",
				text2: error.message,
				position: "bottom",
				bottomOffset: 80,
				animationConfig: { type: "spring", friction: 6, tension: 40 },
			});
		},
	});

	return mutation;
}
