import { Router } from "express";
import { createPackage } from "../controllers/packageController";

const router = Router();

router.post("/", createPackage);

export default router;