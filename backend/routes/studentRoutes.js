import express from "express";
import { getStudentProfile, createOrUpdateStudentProfile } from "../controllers/studentProfileController.js";
import { protect } from "../middleware/auth.js";
const router = express.Router();
router.get("/profile", protect, getStudentProfile);
router.post("/profile", protect, createOrUpdateStudentProfile);
export default router;
