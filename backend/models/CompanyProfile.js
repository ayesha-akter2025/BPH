import mongoose from "mongoose";
const companyProfileSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true, required: true },
  name: { type: String, required: true },
  industry: String,
  description: String,
  location: String,
  companySize: String,
  website: String,
  updatedAt: { type: Date, default: Date.now }
});
export default mongoose.model("CompanyProfile", companyProfileSchema);
