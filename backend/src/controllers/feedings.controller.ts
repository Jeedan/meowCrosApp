import type { Request, Response } from "express";
import { getUserId } from "../utils/getUser.ts";
import type {
	DeletePlateParams,
	FeedingLogId,
	FeedingLogInput,
	FeedingLogQuery,
} from "../../../shared/index.ts";
import {
	createFeedingLog,
	deleteFeedingLog,
	deletePlateItem,
	getFeedingLog,
} from "../db/queries/feedings.ts";
import { respondWithJson } from "../utils/json.ts";

// example query
// %2F is the URL-encoded /
// /feedings?date=2026-11-29&timezone=Europe%2FIstanbul
// /feedings?from=2026-11-29&to=2026-11-22&timezone=Europe%2FIstanbul
export async function handlerGetFeedings(req: Request, res: Response) {
	// grab userId
	const userId = getUserId(res);
	// get query parameters, check if params exist and validate
	const parsedQuery = res.locals.validatedData?.query as FeedingLogQuery;
	const timezone = parsedQuery.timezone;
	const startDate = parsedQuery.from;
	const endDate = parsedQuery.to;
	// call db service for feedings to construct payload
	const payload = await getFeedingLog(userId, timezone, startDate, endDate);
	// respond
	respondWithJson(res, 200, payload);
}

export async function handlerCreateFeedings(req: Request, res: Response) {
	// grab userId
	const userId = getUserId(res);
	// grab body from req
	// validate body, throw if invalid
	const parsedBody = res.locals.validatedData?.body as FeedingLogInput;
	// call db service function to construct payload
	const payload = await createFeedingLog(userId, parsedBody);
	// respond
	respondWithJson(res, 201, payload);
}

export async function handlerDeleteFeeding(req: Request, res: Response) {
	// grab userId
	const userId = getUserId(res);
	// grab feedingsId from parameters and validate
	const parsedParams = res.locals.validatedData?.params as FeedingLogId;
	const feedingId = parsedParams.feedingId;
	// call db service function
	const deleted = await deleteFeedingLog(userId, feedingId);
	// respond
	respondWithJson(res, 200, deleted);
}

export async function handlerDeletePlate(req: Request, res: Response) {
	const userId = getUserId(res);
	const parsedParams = res.locals.validatedData?.params as DeletePlateParams;
	const feedinglogId = parsedParams.feedingId;
	const plateId = parsedParams.plateId;

	const deletedPlate = await deletePlateItem(userId, feedinglogId, plateId);

	respondWithJson(res, 200, deletedPlate);
}
