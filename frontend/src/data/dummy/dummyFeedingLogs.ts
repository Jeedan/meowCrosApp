import { calculateCaloriesFromServing } from "@/utils/calorieCalculator";
import { randomTimestamp } from "@/utils/dateUtils";
import { randomRange } from "@/utils/random";
import { FeedingLog, PlateItem } from "@shared/types/meal";
import { NutritionData } from "@shared/types/food";
import { foodItems } from "./dummyFoods";
import { randomUUID } from "expo-crypto";

// CREATES DUMMY DATA
export const feedingLog: FeedingLog[] = createFeedingLog(15);

// create a feeding log of 7+ days
// with around 4-10 small plate feedings
// each plateItem around 10-15gram serving food
// initial loop to determin number of days
// another loop to determin the number of daily feedings (test with 4)
// for each feeding create a random plate
// use incrementId for the id
// use "13" for userId
// loggedAt -  create a helper function that
// - create a date based on the index of the loop
// - create random timestamp for each feeding
// return the constructed feeding log
function createFeedingLog(days: number) {
	const feedingLog: FeedingLog[] = [];

	const numFeedings = randomRange(7, 10);

	for (let i = 0; i < days; i++) {
		for (let j = 0; j < numFeedings; j++) {
			const log: FeedingLog = {
				id: randomUUID(),
				userId: "13",
				// to get randomized timestamps for each feeding per day
				// TODO: instead of random time, make it a random start time of 7-9am
				// then every 2-3 hour intervals afterwards
				// ending at 23:59
				loggedAt: randomTimestamp(i),
				plate: createRandomPlate(),
			};
			feedingLog.push(log);
		}
	}
	// TODO: return feeding log sorted by hours and minutes
	return feedingLog.sort(
		(a, b) => a.loggedAt.getHours() - b.loggedAt.getHours(),
	);
}

// create random plateItem
// random number from 10-15g
function createRandomPlateItem() {
	const foodId = Math.floor(Math.random() * foodItems.length);
	const food = foodItems[foodId];
	const nutrition: NutritionData = {
		foodType: food.foodType,
		ashPCT: food.ashPCT,
		fiberPCT: food.fiberPCT,
		fatPCT: food.fatPCT,
		moisturePCT: food.moisturePCT,
		proteinPCT: food.proteinPCT,
	};
	// random number from 10-15g
	const minServing = 10;
	const maxServing = 20;
	const served = randomRange(minServing, maxServing);

	const item: PlateItem = {
		id: randomUUID(),
		foodId: food.id,
		foodType: food.foodType,
		foodNameSnapshot: food.name,
		proteinPCT: food.proteinPCT,
		fatPCT: food.fatPCT,
		ashPCT: food.ashPCT,
		moisturePCT: food.moisturePCT,
		fiberPCT: food.fiberPCT,
		gramsServed: served,
		kcalCalculated: calculateCaloriesFromServing(served, nutrition),
	};

	return item;
}

// create a random plate of 1-3 plateitems
function createRandomPlate() {
	const plate: PlateItem[] = [];
	const numOfPlateItems = randomRange(1, 3);
	for (let i = 0; i < numOfPlateItems; i++) {
		const item = createRandomPlateItem();
		plate.push(item);
	}

	return plate;
}
