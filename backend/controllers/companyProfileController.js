import CompanyProfile from "../models/CompanyProfile.js";
export const getCompanyProfile = async (req,res) => {
  try{
    if (req.user.role !== "recruiter") return res.status(403).json({ msg: "Forbidden" });
    const p = await CompanyProfile.findOne({ user: req.user._id }).populate("user","name email userId");
    res.json({ profile: p });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
export const createOrUpdateCompanyProfile = async (req,res) => {
  try{
    if (req.user.role !== "recruiter") return res.status(403).json({ msg: "Forbidden" });
    const { name, industry, description, location, companySize, website } = req.body;
    let p = await CompanyProfile.findOne({ user: req.user._id });
    if (!p) p = new CompanyProfile({ user: req.user._id, name, industry, description, location, companySize, website });
    else { p.name=name; p.industry=industry; p.description=description; p.location=location; p.companySize=companySize; p.website=website; }
    await p.save();
    res.json({ profile: p });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};
