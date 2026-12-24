import { Router } from "express";

import adminRoutes from "./adminRoutes.js";
import userRoutes from "./userRoutes.js";
import driverRoutes from "./driverRoutes.js";
import locationRoutes from "./locationRoutes.js";
import gpsRoutes from "./gpsRoutes.js";
import packageRoutes from "./packageRoutes.js";

const router = Router();

router.use("/admin", adminRoutes);
router.use("/users", userRoutes);
router.use("/drivers", driverRoutes);
router.use("/locations", locationRoutes);
router.use("/tracking", gpsRoutes);
router.use("/packages", packageRoutes);

export default router;