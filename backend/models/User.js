import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  studentId: { type: String },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["student","recruiter","admin"], default: "student" },
  isVerified: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("User", userSchema);
