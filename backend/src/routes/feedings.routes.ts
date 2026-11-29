import express from "express";
import { authenticateHandler } from "../middleware/authenticateHandler.ts";
import {
	handlerCreateFeedings,
	handlerDeleteFeeding,
	handlerGetFeedings,
} from "../controllers/feedings.controller.ts";
import { validateRequest } from "../middleware/validateRequest.ts";
import {
	feedingLogInputSchema,
	feedingLogQuerySchema,
} from "../../../shared/index.ts";

const router = express.Router();

router.use(authenticateHandler);

router
	.route("/feedings")
	.get(
		validateRequest(
			feedingLogQuerySchema,
			"query",
			"Invalid Feeding log Query Parameters.",
		),
		handlerGetFeedings,
	)
	.post(
		validateRequest(
			feedingLogInputSchema,
			"body",
			"Invalid Feeding log Data.",
		),
		handlerCreateFeedings,
	);

// DELETE `/api/v1/feedings/:id` Delete a feeding log and its plate items
router.route("/feedings/:feedingId").delete(handlerDeleteFeeding);

export default router;
