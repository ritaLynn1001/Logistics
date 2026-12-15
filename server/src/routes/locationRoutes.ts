import { Router } from "express";
import {
  getCities,
  getTownshipsByCity,
} from "../controllers/locationController.js";

const router = Router();

router.get("/cities", getCities);
router.get("/cities/:cityId/townships", getTownshipsByCity);

export default router;