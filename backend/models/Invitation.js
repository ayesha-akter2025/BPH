import mongoose from "mongoose";
const invitationSchema = new mongoose.Schema({
  recruiter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: false },
  message: String,
  status: { type: String, enum: ["pending","accepted","declined"], default: "pending" },
  createdAt: { type: Date, default: Date.now }
});
export default mongoose.model("Invitation", invitationSchema);
