import express from "express";
import { authenticateHandler } from "../middleware/authenticateHandler.ts";
import {
	handlerCreateNotificationSettings,
	handlerGetNotificationSettings,
	handlerUpdateNotificationSettings,
} from "../controllers/notificationSettings.controller.ts";
import { validateRequest } from "../middleware/validateRequest.ts";
import { notificationsFormSchema } from "../../../shared/index.ts";

const router = express.Router();

router.use(authenticateHandler);

router
	.route("/notifications")
	.get(
		validateRequest(
			notificationsFormSchema,
			"body",
			"Invalid Notification Settings data.",
		),
		handlerGetNotificationSettings,
	)
	.post(
		validateRequest(
			notificationsFormSchema,
			"body",
			"Invalid Notification Settings data.",
		),
		handlerCreateNotificationSettings,
	);

router
	.route("/notifications/:id")
	.patch(
		validateRequest(
			notificationsFormSchema,
			"params",
			"Invalid Notification settings parameters",
		),
		validateRequest(
			notificationsFormSchema,
			"body",
			"Invalid Notification settings body",
		),
		handlerUpdateNotificationSettings,
	);

export default router;
