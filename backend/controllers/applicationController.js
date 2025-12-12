import Application from "../models/Application.js";
import Job from "../models/Job.js";
import StudentProfile from "../models/StudentProfile.js";
export const applyToJob = async (req,res) => {
  try{
    const { jobId } = req.body;
    const job = await Job.findById(jobId); if (!job) return res.status(404).json({ msg: "Job not found" });
    if (job.status !== "Open") return res.status(400).json({ msg: "Not open" });
    const exists = await Application.findOne({ user: req.user._id, job: jobId }); if (exists) return res.status(400).json({ msg: "Already applied" });
    const profile = await StudentProfile.findOne({ user: req.user._id });
    const snapshot = profile ? { ...profile.toObject() } : { name: req.user.name, email: req.user.email };
    const app = await Application.create({ job: jobId, user: req.user._id, profileSnapshot: snapshot });
    res.status(201).json({ application: app });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const getMyApplications = async (req,res) => {
  try{ const apps = await Application.find({ user: req.user._id }).populate("job").sort({ createdAt:-1 }); res.json({ applications: apps }); }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
