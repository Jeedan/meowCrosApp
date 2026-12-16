import { apiRequest } from "@/lib/api-client";
import { authClient } from "@/lib/auth-client";
import {
	calculateAshPCT,
	calculateCaloriesFromServing,
} from "@/utils/calorieCalculator";
import { endpoints, queryKeys } from "@/utils/constants";
import { showToast } from "@/utils/toasts";
import {
	FeedingLogInput,
	FeedingLogResponse,
	FoodResponse,
	PlateItemInput,
	PlateItemResponse,
} from "@shared/index";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";

type CreateFeedingProps = {
	feeding: FeedingLogInput;
	startDate: string;
	endDate?: string;
};

async function createFeeding(feeding: FeedingLogInput) {
	console.log("POST feeding started", Date.now());
	const response = await apiRequest<FeedingLogResponse>(
		endpoints.feedingLogs,
		"POST",
		feeding,
	);

	console.log("POST feeding completed", Date.now());
	return response;
}

export default function useCreateFeeding() {
	const queryClient = useQueryClient();
	const { data: session } = authClient.useSession();
	const userId = session?.user.id;
	const mutation = useMutation({
		mutationKey: [queryKeys.feedingLogs, "create"],
		mutationFn: ({ feeding }: CreateFeedingProps) => createFeeding(feeding),
		onMutate: async (newFeeding) => {
			// cancel any current refetches
			// so we don't overwrite current mutation
			console.log("onMutate started", Date.now());
			const queryKey = [
				queryKeys.feedingLogs,
				userId,
				newFeeding.startDate,
				newFeeding.endDate,
			];

			await queryClient.cancelQueries({
				queryKey,
			});

			const previousFeedings =
				queryClient.getQueryData<FeedingLogResponse[]>(queryKey);

			if (previousFeedings) {
				// construct a feedingLogresponse
				const foods = queryClient.getQueryData<FoodResponse[]>([
					queryKeys.foods,
					userId,
				]);

				let canOptimisticallyUpdate = true;

				if (!foods) {
					canOptimisticallyUpdate = false;
				}

				const optimisticPlateItems = newFeeding.feeding.plateItems.map(
					(item) => {
						const food = foods?.find(
							(food) => food.id === item.foodId,
						);
						// skip if no valid food exists
						if (!food) {
							canOptimisticallyUpdate = false;
							return null;
						}
						return buildOptimisticPlateItem(item, food);
					},
				);

				if (canOptimisticallyUpdate) {
					// check if each item is of the correct type and not null
					const validPlateItems = optimisticPlateItems.filter(
						(item): item is PlateItemResponse => item !== null,
					);

					const now = new Date().toISOString();
					const optimisticFeeding: FeedingLogResponse = {
						id: Crypto.randomUUID(),
						loggedAt: newFeeding.feeding.loggedAt,
						createdAt: now,
						updatedAt: now,

						plateItems: validPlateItems,
					};
					queryClient.setQueryData(queryKey, [
						...previousFeedings,
						optimisticFeeding,
					]);
				}
			}

			console.log("optimistic cache updated", Date.now());
			return { previousFeedings, queryKey };
		},
		onError: (error, variables, context) => {
			// Display a toast message
			showToast(
				"error",
				"Failed to create feeding",
				`${error.message ?? "Something went wrong."}`,
			);
			if (context) {
				queryClient.setQueryData(
					context.queryKey,
					context.previousFeedings,
				);
			}
		},

		onSettled: (data, error, variables, onMutateResult, context) => {
			// Invalidate and refetch
			// on error or success
			if (onMutateResult) {
				return queryClient.invalidateQueries({
					queryKey: onMutateResult.queryKey,
				});
			}
		},
	});
	return mutation;
}

function buildOptimisticPlateItem(
	item: PlateItemInput,
	food: FoodResponse,
): PlateItemResponse {
	const ashPCT = calculateAshPCT(food.ashPCT ?? undefined, food.foodType);

	return {
		id: Crypto.randomUUID(),
		foodId: food.id,
		foodNameSnapshot: food.name,
		brandSnapshot: food.brand,
		foodTypeSnapshot: food.foodType,
		proteinPCTSnapshot: food.proteinPCT,
		fatPCTSnapshot: food.fatPCT,
		fiberPCTSnapshot: food.fiberPCT,
		moisturePCTSnapshot: food.moisturePCT,
		ashPCTSnapshot: ashPCT,
		gramsServed: item.gramsServed,
		kcalCalculated: calculateCaloriesFromServing(item.gramsServed, {
			foodType: food.foodType,
			proteinPCT: food.proteinPCT,
			fatPCT: food.fatPCT,
			fiberPCT: food.fiberPCT,
			moisturePCT: food.moisturePCT,
			ashPCT,
		}),
	};
}
