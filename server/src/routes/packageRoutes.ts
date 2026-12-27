import { Router } from "express";

import {
  createPackage,
  assignPackage,
  getPackages,
  assignPackages,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

const router = Router();

router.get("/", getPackages);
router.post("/", createPackage);
router.post("/batch-assign", assignPackages);
router.post("/:id/assign", assignPackage);
router.put("/:id", updatePackage);
router.delete("/:id", deletePackage);

export default router;
