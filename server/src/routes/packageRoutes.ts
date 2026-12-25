import { Router } from "express";

import {
  createPackage,
  assignPackage,
  getPackages,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

const router = Router();

router.get("/", getPackages);
router.post("/", createPackage);
router.post("/:id/assign", assignPackage);
router.put("/:id", updatePackage);
router.delete("/:id", deletePackage);

export default router;
