import express from "express";
import * as appCtrl from "../controllers/applicationController.js";
import { protect } from "../middleware/auth.js";
const router = express.Router();
router.post("/apply", protect, appCtrl.applyToJob);
router.get("/my-applications", protect, appCtrl.getMyApplications);
export default router;
