import type { DummyCatProfile, FeedingLogResponse } from "@shared/index";
import { FeedingLog } from "@shared/types/meal";
import { NutritionData } from "@shared/types/food";
import { ASH_PERCENTAGE_DRY, ASH_PERCENTAGE_WET } from "./constants";
// Lifestyle	Multiplier
// Neutered adult (inactive)	RER × 1.2
// Intact adult	RER × 1.4
// Weight loss goal	RER × 0.8
// Weight gain goal	RER × 1.2–1.4
// Kitten (< 12 months)	RER × 2.5
enum Multipliers {
	NEUTERED_ADULT_INACTIVE_MULTIPLIER = 1.2,
	INTACT_ADULT_MULTIPLIER = 1.4,
	WEIGHT_LOSS_MULTIPLIER = 0.8,
	WEIGHT_GAIN_MULTIPLIER = 1.3,
	KITTEN_MULTIPLIER = 2.5,
}

function calculateRER(weight_kg: number, multiplier: Multipliers) {
	const RER = 70 * Math.pow(weight_kg, 0.75);

	return Math.round(RER * multiplier);
}

// TODO: add optional manual daily calorie limit
// optionally pass in a manual multiplier as well
// take it as a second parameter
// check before isKitten
// if a value is not 0 or "", use it
// other wise move on through the RER calculations.
export function calcTotalDailyCalories(catProfile: DummyCatProfile) {
	const isKitten = catProfile.ageMonths < 12;
	if (isKitten) {
		return calculateRER(catProfile.weight, Multipliers.KITTEN_MULTIPLIER);
	} else {
		switch (catProfile.goal) {
			case "maintain":
				if (catProfile.isNeutered) {
					return calculateRER(
						catProfile.weight,
						Multipliers.NEUTERED_ADULT_INACTIVE_MULTIPLIER,
					);
				}
				return calculateRER(
					catProfile.weight,
					Multipliers.INTACT_ADULT_MULTIPLIER,
				);
			case "lose":
				return calculateRER(
					catProfile.weight,
					Multipliers.WEIGHT_LOSS_MULTIPLIER,
				);
			case "gain":
				return calculateRER(
					catProfile.weight,
					Multipliers.WEIGHT_GAIN_MULTIPLIER,
				);
			default:
				return calculateRER(
					catProfile.weight,
					Multipliers.NEUTERED_ADULT_INACTIVE_MULTIPLIER,
				);
		}
	}
}

// Food 1 — Chicken & Rice Entree (Gravy)
// Protein 11%, Fat 2%, Fiber 1.5%, Moisture 80%, Ash 2.7%
// Carbs = 100 − 11 − 2 − 1.5 − 80 − 2.7 = 2.8%
// 2.8%kcal/100g = (11×3.5) + (2×8.5) + (2.8×3.5) = 38.5 + 17 + 9.8 = ≈65kcal/100g
export function calculateAshPCT(
	ashPCT: number | undefined,
	foodType: "wet" | "dry",
) {
	if (ashPCT != null) {
		return ashPCT;
	}
	return foodType === "wet" ? ASH_PERCENTAGE_WET : ASH_PERCENTAGE_DRY;
}

export function calculateCaloriesFromServing(
	servingSize: number,
	food: NutritionData,
) {
	const ashPCT = calculateAshPCT(food.ashPCT, food.foodType);
	const protein = food.proteinPCT;
	const fat = food.fatPCT;
	const fiber = food.fiberPCT;
	const moisture = food.moisturePCT;

	const carbs = 100 - protein - fat - fiber - moisture - ashPCT;

	// make sure we can't have negative carbs
	const guardCarbs = Math.max(0, carbs);

	const calsPerHundredGram = protein * 3.5 + fat * 8.5 + guardCarbs * 3.5;
	const calsPerServing = (calsPerHundredGram / 100) * servingSize;
	return Math.round(calsPerServing);
}

export function calculateKcalPer100g(food: NutritionData) {
	const calories = calculateCaloriesFromServing(100, food);
	return calories;
}

export function warningOver100percent(nutrition: NutritionData) {
	const ash = calculateAshPCT(nutrition.ashPCT, nutrition.foodType);
	const protein = nutrition.proteinPCT;
	const fat = nutrition.fatPCT;
	const fiber = nutrition.fiberPCT;
	const moisture = nutrition.moisturePCT;

	const percentageWarning = protein + fat + fiber + moisture + ash > 100;
	return percentageWarning;
}

// return the calories consumed for 1 feedinglog day.
export function caloriesConsumedPerDay(todaysFeeding: FeedingLogResponse[]) {
	const caloriesConsumed = todaysFeeding.reduce(
		(acc, log) =>
			acc +
			log.plateItems.reduce((a, meal) => a + meal.kcalCalculated, 0),
		0,
	);

	return caloriesConsumed;
}

// return calories consumed for singular log entry
export function caloriesConsumedPerLog(log: FeedingLog) {
	return log.plate.reduce((a, item) => a + item.kcalCalculated, 0);
}

export function caloriesConsumedPercentage(
	caloriesConsumed: number,
	totalDailyCalories: number,
) {
	const consumedPercentage =
		totalDailyCalories > 0
			? Math.round((caloriesConsumed / totalDailyCalories) * 100)
			: 0;
	return consumedPercentage;
}

export function calorieBreakdown(
	caloriesConsumed: number,
	consumedPercentage: number,
	totalDailyCalories: number,
) {
	return {
		consumed: caloriesConsumed,
		consumedPercentage: consumedPercentage,
		total: totalDailyCalories,
	};
}
