import { apiRequest } from "@/lib/api-client";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import { CatProfilePatch, CatProfileResponse } from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";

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
			showToast(
				"error",
				"Failed to update cat profile data",
				`${error.message ?? "Something went wrong."}`,
			);
		},
	});

	return mutation;
}
