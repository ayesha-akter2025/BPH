import express from "express";
import * as talentCtrl from "../controllers/talentController.js";
import { protect } from "../middleware/auth.js";
const router = express.Router();
router.get("/search", protect, talentCtrl.searchStudents);
router.post("/invitations", protect, talentCtrl.sendInvitation);
router.get("/invitations", protect, talentCtrl.getInvitationsForStudent);
router.patch("/invitations/:id/respond", protect, talentCtrl.respondInvitation);
export default router;
