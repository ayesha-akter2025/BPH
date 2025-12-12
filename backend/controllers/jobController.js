import Job from "../models/Job.js";
export const createJob = async (req,res) => {
  try{
    if (req.user.role !== "recruiter") return res.status(403).json({ msg: "Forbidden" });
    const { title, description, location, skills, type, salaryRange, salaryMin, salaryMax, deadline } = req.body;
    const skillsArr = Array.isArray(skills)? skills : (skills? skills.split(",").map(s=>s.trim()) : []);
    const job = await Job.create({ title, description, company: req.body.company || req.user.name, location, skills:skillsArr, type, salaryRange, salaryMin, salaryMax, deadline: deadline? new Date(deadline): undefined, postedBy: req.user._id });
    res.status(201).json(job);
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const getMyJobs = async (req,res) => {
  try{ const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt:-1 }); res.json(jobs); } catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const updateJob = async (req,res) => {
  try{
    const job = await Job.findById(req.params.id); if (!job) return res.status(404).json({ msg: "Not found" });
    if (job.postedBy.toString() !== req.user._id.toString()) return res.status(403).json({ msg: "Forbidden" });
    const updates = req.body;
    if (updates.skills && typeof updates.skills === "string") updates.skills = updates.skills.split(",").map(s=>s.trim());
    if (updates.deadline) updates.deadline = new Date(updates.deadline);
    const updated = await Job.findByIdAndUpdate(req.params.id, updates, { new: true });
    res.json(updated);
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const deleteJob = async (req,res) => {
  try{
    const job = await Job.findById(req.params.id); if (!job) return res.status(404).json({ msg: "Not found" });
    if (job.postedBy.toString() !== req.user._id.toString()) return res.status(403).json({ msg: "Forbidden" });
    await job.deleteOne();
    res.json({ msg: "Deleted" });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const searchJobs = async (req,res) => {
  try{
    const { keyword, location, minSalary, maxSalary } = req.query;
    let q = { status: "Open" };
    if (keyword) q.$or = [{ title: { $regex: keyword, $options: "i" } }, { company: { $regex: keyword, $options: "i" } }, { description: { $regex: keyword, $options: "i" } }];
    if (location) q.location = { $regex: location, $options: "i" };
    if (minSalary) q.salaryMin = { $gte: Number(minSalary) };
    if (maxSalary) q.salaryMax = { $lte: Number(maxSalary) };
    const jobs = await Job.find(q).sort({ createdAt:-1 });
    res.json({ count: jobs.length, jobs });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const getJobDetails = async (req,res) => {
  try{
    const job = await Job.findById(req.params.jobId).populate("postedBy","name email userId");
    if (!job) return res.status(404).json({ msg: "Job not found" });
    res.json({ job });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
