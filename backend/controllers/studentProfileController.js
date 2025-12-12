import StudentProfile from "../models/StudentProfile.js";
export const getStudentProfile = async (req,res) => {
  try{
    if (req.user.role !== "student") return res.status(403).json({ msg: "Forbidden" });
    const p = await StudentProfile.findOne({ user: req.user._id }).populate("user","name email userId");
    res.json({ profile: p });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
export const createOrUpdateStudentProfile = async (req,res) => {
  try{
    if (req.user.role !== "student") return res.status(403).json({ msg: "Forbidden" });
    const { department, cgpa, skills, interests, workExperience, education } = req.body;
    let p = await StudentProfile.findOne({ user: req.user._id });
    const skillsArr = Array.isArray(skills)? skills : (skills? skills.split(",").map(s=>s.trim()) : []);
    const interestsArr = Array.isArray(interests)? interests : (interests? interests.split(",").map(s=>s.trim()) : []);
    if (!p) {
      p = new StudentProfile({ user: req.user._id, department, cgpa, skills: skillsArr, interests: interestsArr, workExperience: workExperience || [], education: education || [] });
    } else {
      p.department=department; p.cgpa=cgpa; p.skills=skillsArr; p.interests=interestsArr; p.workExperience = workExperience || []; p.education = education || [];
    }
    await p.save();
    res.json({ profile: p });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
