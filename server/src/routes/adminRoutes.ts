import express, { Router } from "express";
import { adminLogin } from "../controllers/authController.js";
import { getMyAdminProfile, updateMyAdminProfile, uploadMyAdminProfileImage } from "../controllers/adminController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";

const router = Router();

router.post("/login", adminLogin);
router.get("/me", authMiddleware, roleMiddleware("ADMIN"), getMyAdminProfile);
router.put("/me", authMiddleware, roleMiddleware("ADMIN"), updateMyAdminProfile);
router.put("/me/profile-image", authMiddleware, roleMiddleware("ADMIN"), express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "5mb" }), uploadMyAdminProfileImage);

export default router;
