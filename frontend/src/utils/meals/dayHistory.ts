import { FeedingLogResponse } from "@shared/index";
import { caloriesConsumedPerLog } from "../calorieCalculator";

// History Screen
export type DayHistory = {
	date: number;
	consumed: number;
};

// create a method that returns a DayHistory array of objects
export function createDayHistory(
	feedingLog: FeedingLogResponse[],
	numberOfDays: number = 7,
) {
	const dayHistory: DayHistory[] = [];

	// create a map, dayTotals which will hold the dateKey as key
	// loggedAt as value
	const dayTotals = new Map<string, DayHistory>();

	for (const log of feedingLog) {
		// create a dateKey using the loggedAt to start
		//const dateKey = `${log.loggedAt.getFullYear()}-${log.loggedAt.getMonth()}-${log.loggedAt.getDate()}`;
		const loggedDate = new Date(log.loggedAt);
		const dateKey = loggedDate.toLocaleDateString("en-GB");
		// console.log("dateKey:", dateKey);
		const kcal = caloriesConsumedPerLog(log);

		if (dayTotals.has(dateKey)) {
			// if the key is in the map, add it and add the kcal to consumed
			// dayHistory.consumed += kcal
			const day = dayTotals.get(dateKey);
			if (!day) continue;
			day.consumed += kcal;
		} else {
			// else if its the first time
			// initialize both fields
			const timestamp = loggedDate.getTime();
			dayTotals.set(dateKey, {
				consumed: kcal,
				date: timestamp,
			});
		}
	}
	// fill missing days
	const startDate = new Date();
	for (let i = 0; i < numberOfDays; i++) {
		const currentDay = new Date(startDate);
		currentDay.setDate(startDate.getDate() - i);
		const dateKey = currentDay.toLocaleDateString("en-GB");
		const dayEntry = {
			consumed: dayTotals.get(dateKey)?.consumed ?? 0,
			date: currentDay.getTime(),
		};
		dayHistory.push(dayEntry);
	}

	dayHistory.sort((a, b) => a.date - b.date);

	//console.log("dayHistory:", JSON.stringify(dayHistory, null, 2));
	return dayHistory;
}
