import type { Request, Response } from "express";
import { getUserId } from "../utils/getUser.ts";
import type { NotificationFormOutput } from "../../../shared/index.ts";
import {
	getNotificationSettings,
	getOrCreateNotificationSettings,
	upsertNotificationSettings,
} from "../db/queries/notificationSettings.ts";
import { respondWithJson } from "../utils/json.ts";
import { NotFoundError } from "../utils/AppError.ts";

export async function handlerGetNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const payload = await getNotificationSettings(userId);
	if (!payload) throw new NotFoundError("Notification settings not found");
	respondWithJson(res, 200, payload);
}

export async function handlerUpsertNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const parsedBody = res.locals.validatedData?.body as NotificationFormOutput;
	const payload = await upsertNotificationSettings(userId, parsedBody);
	respondWithJson(res, 200, payload);
}

// check if user exists
// create notification defaults if none were found
export async function handlerEnsureNotificationSettings(
	req: Request,
	res: Response,
) {
	const userId = getUserId(res);
	const payload = await getOrCreateNotificationSettings(userId);
	respondWithJson(res, 200, payload);
}
