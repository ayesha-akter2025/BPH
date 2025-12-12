import mongoose from "mongoose";
const studentProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },
  department: String,
  cgpa: Number,
  skills: [String],
  interests: [String],
  workExperience: [
    { company: String, position: String, duration: String, description: String }
  ],
  education: [
    { institution: String, degree: String, year: String }
  ],
  updatedAt: { type: Date, default: Date.now }
});
export default mongoose.model("StudentProfile", studentProfileSchema);
