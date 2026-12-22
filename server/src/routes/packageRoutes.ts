import { Router } from "express";

import {
  createPackage,
  getPackages,
  updatePackage,
  deletePackage,
} from "../controllers/packageController";

const router = Router();

router.get("/", getPackages);
router.post("/", createPackage);
router.put("/:id", updatePackage);
router.delete("/:id", deletePackage);

export default router;