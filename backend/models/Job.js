import mongoose from "mongoose";
const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  company: String,
  companyProfile: { type: mongoose.Schema.Types.ObjectId, ref: "CompanyProfile" },
  location: String,
  coordinates: { lat: Number, lng: Number },
  skills: [String],
  requiredSkills: [String],
  type: { type: String, enum: ["Full-time","Part-time","Internship"], default: "Full-time" },
  salaryRange: String,
  salaryMin: Number,
  salaryMax: Number,
  deadline: Date,
  status: { type: String, enum: ["Open","Closed","Filled"], default: "Open" },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
},{ timestamps: true });
export default mongoose.model("Job", jobSchema);
