// GET /api/v1/feedings?date=2026-11-28&timezone=Europe/Istanbul

import { fromZonedTime } from "date-fns-tz";

// midnigth of the starting day

export function dateRange(start: string, end: string, timezone: string) {
	const startDate = fromTimezone(start, timezone);

	// the next day test
	const nextDay = getNextCalendarDay(end);
	const endDate = fromTimezone(nextDay, timezone);
}

// advances the calendar date by one day.
// It uses UTC purely for date math, avoiding the backend's local timezone
export function getNextCalendarDay(date: string): string {
	const [year, month, day] = date.split("-").map(Number);

	const nextDay = new Date(Date.UTC(year, month - 1, day + 1));

	return [
		nextDay.getUTCFullYear(),
		String(nextDay.getUTCMonth() + 1).padStart(2, "0"),
		String(nextDay.getUTCDate()).padStart(2, "0"),
	].join("-");
}

// Helper function to do the above but in one call
// date-fns-tz use this library to convert timezones
// fromZonedTime() interprets midnight in the specified timezone and converts it to a UTC instant.
// We calculate the next midnight independently, so daylight saving transitions are handled correctly.
// TODO: timezone conversion using library
export function fromTimezone(date: string, timezone: string) {
	return fromZonedTime(`${date}T00:00:00`, timezone);
}

// const nextDate = getNextCalendarDay(date.toISOString());
// const startOfDay = fromZonedTime(`${date}T00:00:00`, timezone);

// const startOfNextDay = fromZonedTime(`${nextDate}T00:00:00`, timezone);
