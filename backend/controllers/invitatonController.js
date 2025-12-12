const StudentProfile = require('../models/StudentProfile');
const Invitation = require('../models/Invitation');
const User = require('../models/User');

// 🔍 Recruiter searches for students
exports.searchStudents = async (req, res) => {
  try {
    if (req.user.role !== "recruiter")
      return res.status(403).json({ message: "Forbidden" });

    const q = req.query.q || "";
    const regex = new RegExp(q, "i");

    const results = await StudentProfile.find({
      $or: [
        { skills: regex },
        { interests: regex },
        { department: regex }
      ]
    }).populate("user", "name email");

    res.json({ results });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// 📩 Recruiter sends invitation
exports.sendInvitation = async (req, res) => {
  try {
    if (req.user.role !== "recruiter")
      return res.status(403).json({ message: "Forbidden" });

    const { studentId, jobId, message } = req.body;

    if (!studentId || !jobId)
      return res.status(400).json({ message: "Missing fields" });

    const student = await User.findById(studentId);
    if (!student || student.role !== "student")
      return res.status(400).json({ message: "Invalid student" });

    const inv = new Invitation({
      recruiter: req.user._id,
      student: studentId,
      jobId,
      message
    });

    await inv.save();
    res.json({ invitation: inv });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// 📥 Student sees invitations
exports.getInvitations = async (req, res) => {
  try {
    if (req.user.role !== "student")
      return res.status(403).json({ message: "Forbidden" });

    const invitations = await Invitation.find({ student: req.user._id })
      .populate("recruiter", "name email");

    res.json({ invitations });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// ✔ Student accepts / declines
exports.respondInvitation = async (req, res) => {
  try {
    if (req.user.role !== "student")
      return res.status(403).json({ message: "Forbidden" });

    const invitation = await Invitation.findOne({
      _id: req.params.id,
      student: req.user._id
    });

    if (!invitation)
      return res.status(404).json({ message: "Not found" });

    invitation.status = req.body.status;
    await invitation.save();

    res.json({ invitation });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};
