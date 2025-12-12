import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";
import Invitation from "../models/Invitation.js";
import Job from "../models/Job.js";

export const searchStudents = async (req,res) => {
  try{
    if (req.user.role !== "recruiter") return res.status(403).json({ msg: "Forbidden" });
    const q = req.query.q || "";
    const r = new RegExp(q, "i");
    const results = await StudentProfile.find({ $or: [{ skills: r }, { interests: r }, { department: r }] }).populate("user", "name email userId");
    res.json({ results });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const sendInvitation = async (req,res) => {
  try{
    if (req.user.role !== "recruiter") return res.status(403).json({ msg: "Forbidden" });
    const { studentId, jobId, message } = req.body;
    if (!studentId || !jobId) return res.status(400).json({ msg: "Missing" });
    const student = await User.findById(studentId); if (!student || student.role !== "student") return res.status(400).json({ msg: "Invalid student" });
    const job = await Job.findById(jobId); if (!job) return res.status(400).json({ msg: "Invalid job" });
    const inv = await Invitation.create({ recruiter: req.user._id, student: studentId, job: jobId, message });
    res.json({ invitation: inv });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const getInvitationsForStudent = async (req,res) => {
  try{
    if (req.user.role !== "student") return res.status(403).json({ msg: "Forbidden" });
    const invs = await Invitation.find({ student: req.user._id }).populate("recruiter","name email userId").populate("job");
    res.json({ invitations: invs });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const respondInvitation = async (req,res) => {
  try{
    if (req.user.role !== "student") return res.status(403).json({ msg: "Forbidden" });
    const inv = await Invitation.findOne({ _id: req.params.id, student: req.user._id });
    if (!inv) return res.status(404).json({ msg: "Not found" });
    const { status } = req.body;
    if (!["accepted","declined"].includes(status)) return res.status(400).json({ msg: "Invalid" });
    inv.status = status; await inv.save();
    res.json({ invitation: inv });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
