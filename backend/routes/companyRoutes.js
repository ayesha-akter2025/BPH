import express from "express";
import { getCompanyProfile, createOrUpdateCompanyProfile } from "../controllers/companyProfileController.js";
import { protect } from "../middleware/auth.js";
const router = express.Router();
router.get("/profile", protect, getCompanyProfile);
router.post("/profile", protect, createOrUpdateCompanyProfile);
export default router;
