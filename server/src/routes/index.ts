import { Router } from "express";
import adminRoutes from "./‌adminRoutes.js";
import userRoutes from "./userRoutes.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/users", userRoutes);

export default router;