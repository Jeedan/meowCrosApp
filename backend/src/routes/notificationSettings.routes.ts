import express from "express";
import { authenticateHandler } from "../middleware/authenticateHandler.ts";
import {
	handlerEnsureNotificationSettings,
	handlerGetNotificationSettings,
	handlerUpsertNotificationSettings,
} from "../controllers/notificationSettings.controller.ts";
import { validateRequest } from "../middleware/validateRequest.ts";
import { notificationsPutSchema } from "../../../shared/index.ts";

const router = express.Router();

router.use(authenticateHandler);

router
	.route("/notifications")
	.get(handlerGetNotificationSettings)
	.put(
		validateRequest(
			notificationsPutSchema,
			"body",
			"Invalid Notifications form data",
		),
		handlerUpsertNotificationSettings,
	);

router.route("/notifications/ensure").post(handlerEnsureNotificationSettings);

export default router;
