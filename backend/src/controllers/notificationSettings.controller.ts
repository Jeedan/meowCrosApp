import type { Request, Response } from "express";
import { getUserId } from "../utils/getUser.ts";
import type {
	NotificationFormOutput,
	NotificationPatch,
} from "../../../shared/index.ts";
import {
	createNotificationSettings,
	getNotificationSettings,
	getOrCreateNotificationSettings,
	updateNotificationSettings,
} from "../db/queries/notificationSettings.ts";
import { respondWithJson } from "../utils/json.ts";

export async function handlerGetNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const payload = await getNotificationSettings(userId);
	respondWithJson(res, 200, payload);
}

export async function handlerCreateNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const parsedBody = res.locals.validatedData?.body as NotificationFormOutput;
	const payload = await createNotificationSettings(userId, parsedBody);
	respondWithJson(res, 201, payload);
}

export async function handlerUpdateNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const parsedBody = res.locals.validatedData?.body as NotificationPatch;
	const payload = await updateNotificationSettings(userId, parsedBody);
	respondWithJson(res, 200, payload);
}

// TODO: not sure how to really call this yet.
// haven't done a get and create call at the same time
// does it count as a post request?
// return 200 or 201?
export async function handlerGetOrCreateNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const payload = await getOrCreateNotificationSettings(userId);
	respondWithJson(res, 200, payload);
}
