import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { roleMiddleware } from "../middleware/roleMiddleware.js";
import { createUser, getAllUsers, getUserById , updateUser, deleteUser, changePassword, getMyProfile } from "../controllers/userController.js";
import { userLogin } from "../controllers/authController.js";



const router = Router();

router.post("/login", userLogin);

router.get( "/test",authMiddleware, roleMiddleware("ADMIN"),
  (req, res) => {
    res.json({
      success: true,
      message: "Admin access granted",
    });
  }
);

router.get('/',authMiddleware, roleMiddleware("ADMIN"), getAllUsers);

// User gets their own profile
router.get("/me", authMiddleware, roleMiddleware("USER"),
  getMyProfile
);

router.get('/:id',authMiddleware, roleMiddleware("ADMIN"), getUserById);

router.post('/',authMiddleware, roleMiddleware("ADMIN"), createUser);

router.put('/:id', authMiddleware, roleMiddleware("ADMIN"), updateUser);

router.delete('/:id', authMiddleware, roleMiddleware("ADMIN"), deleteUser);

router.patch('/change-password', authMiddleware, roleMiddleware("USER"), changePassword);

export default router;