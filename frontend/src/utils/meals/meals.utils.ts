import { FeedingLog, PlateItem } from "@shared/types/meal";
import { NutritionData } from "@shared/types/food";

import { randomUUID } from "expo-crypto";
import { calculateCaloriesFromServing } from "../calorieCalculator";

type CreateMealItem = {
	foodId: string;
	foodNameSnapshot: string;
	gramsServed: number;
} & NutritionData;

type CreateMealInput = {
	userId: string;
	loggedAt: Date;
	items: CreateMealItem[];
};

// TODO Legacy for Dummy data
export function createMeal(input: CreateMealInput): FeedingLog {
	const plate: PlateItem[] = input.items.map((item) => ({
		id: randomUUID(),
		gramsServed: item.gramsServed,
		foodType: item.foodType,
		foodId: item.foodId,
		kcalCalculated: calculateCaloriesFromServing(item.gramsServed, item),
		foodNameSnapshot: item.foodNameSnapshot,
		proteinPCT: item.proteinPCT,
		fiberPCT: item.fiberPCT,
		fatPCT: item.fatPCT,
		moisturePCT: item.moisturePCT,
		ashPCT: item.ashPCT,
	}));

	return {
		id: randomUUID(),
		userId: input.userId,
		loggedAt: input.loggedAt,
		plate: plate,
	};
}
