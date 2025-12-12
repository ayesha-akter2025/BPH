const express = require("express");
const { auth } = require("../middleware/auth");
const {
  searchStudents,
  sendInvitation,
  getInvitations,
  respondInvitation
} = require("../controllers/invitationController");

const router = express.Router();

// Recruiter search students
router.get("/search", auth, searchStudents);

// Recruiter sends invitation
router.post("/", auth, sendInvitation);

// Student reads invitations
router.get("/", auth, getInvitations);

// Student accepts/declines invitation
router.patch("/:id/respond", auth, respondInvitation);

module.exports = router;
