import express from "express";
import { authenticateHandler } from "../middleware/authenticateHandler.ts";
import {
	handlerCreateFeedings,
	handlerDeleteFeeding,
	handlerGetFeedings,
	handlerDeletePlate,
} from "../controllers/feedings.controller.ts";
import { validateRequest } from "../middleware/validateRequest.ts";
import {
	feedinglogDeletePlateSchema,
	feedingLogIdSchema,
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

// DELETE `/api/v1/feedings/:feedingId` Delete a feeding log and its plate items
router
	.route("/feedings/:feedingId")
	.delete(
		validateRequest(
			feedingLogIdSchema,
			"params",
			"Invalid Feeding log id.",
		),
		handlerDeleteFeeding,
	);
// DELETE PlateItem /api/v1/feedings/:feedingId/:plateId
router
	.route("/feedings/:feedingId/:plateId")
	.delete(
		validateRequest(
			feedinglogDeletePlateSchema,
			"params",
			"Invalid Feeding log or Plate id.",
		),
		handlerDeletePlate,
	);

export default router;
