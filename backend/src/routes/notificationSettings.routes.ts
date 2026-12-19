import express from "express";
import { authenticateHandler } from "../middleware/authenticateHandler.ts";
import {
	handlerCreateNotificationSettings,
	handlerGetNotificationSettings,
	handlerGetOrCreateNotificationSettings,
	handlerUpdateNotificationSettings,
} from "../controllers/notificationSettings.controller.ts";
import { validateRequest } from "../middleware/validateRequest.ts";
import {
	notificationsFormSchema,
	notificationsPatchSchema,
} from "../../../shared/index.ts";

const router = express.Router();

router.use(authenticateHandler);

router
	.route("/notifications")
	.get(handlerGetNotificationSettings)
	.post(
		validateRequest(
			notificationsFormSchema,
			"body",
			"Invalid Notification Settings data.",
		),
		handlerCreateNotificationSettings,
	)
	.put(
		validateRequest(
			notificationsPatchSchema,
			"body",
			"Invalid Notification settings body",
		),
		handlerUpdateNotificationSettings,
	);

router
	.route("/notifications/ensure")
	.put(handlerGetOrCreateNotificationSettings);

export default router;
