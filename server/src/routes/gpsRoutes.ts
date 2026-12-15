import { Router } from "express";
import {
  updateLocation,
  getLatestLocation,
} from "../controllers/gpsController.js";
import { deviceAuthMiddleware } from "../middleware/deviceAuthMiddleware.js";

const router = Router();

router.post(
  "/location",
  deviceAuthMiddleware,
  updateLocation
);

router.get(
  "/driver/:driverId/latest",
  getLatestLocation
);

export default router;