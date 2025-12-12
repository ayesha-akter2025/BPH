import User from "../models/User.js";
import Otp from "../models/Otp.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import sendEmail from "../utils/sendEmail.js";

function generateOtp(){ return Math.floor(100000 + Math.random()*900000).toString(); }

export const signup = async (req,res) => {
  try{
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(400).json({ msg: "Missing fields" });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ msg: "Email already exists" });

    // Students must use BRACU domain
    if (role === "student" && !email.endsWith("@g.bracu.ac.bd")) {
      return res.status(400).json({ msg: "Students must use @g.bracu.ac.bd" });
    }

    const code = generateOtp();
    const expiresAt = new Date(Date.now() + 10*60*1000);
    await Otp.deleteMany({ email });
    await Otp.create({ email, code, expiresAt, userData: { name, password, role: role || "student" } });

    await sendEmail(email, "BRACU Placement Hub - Verify", `Your code: ${code}`);
    res.json({ msg: "OTP sent", email });
  }catch(err){ console.error(err); res.status(500).json({ msg: "Server error" }); }
};

export const verifyOtp = async (req,res) => {
  try{
    const { email, otp } = req.body;
    const record = await Otp.findOne({ email, code: otp });
    if (!record) return res.status(400).json({ msg: "Invalid OTP" });
    if (record.expiresAt < new Date()) return res.status(400).json({ msg: "Expired" });

    const { name, password, role } = record.userData;
    const passwordHash = await bcrypt.hash(password, 10);
    const userId = email.split("@")[0];
    const user = await User.create({ userId, name, email, passwordHash, role, isVerified: true });
    await Otp.deleteOne({ _id: record._id });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "12h" });
    res.json({ msg: "Registered", token, user: { id: user._id, userId: user.userId, name: user.name, email: user.email, role: user.role } });
  }catch(err){ console.error(err); res.status(500).json({ msg: "Server error" }); }
};

export const resendOtp = async (req,res) => {
  try{
    const { email } = req.body;
    const existing = await Otp.findOne({ email });
    if (!existing) return res.status(400).json({ msg: "No pending OTP" });
    const code = generateOtp(); existing.code = code; existing.expiresAt = new Date(Date.now() + 10*60*1000);
    await existing.save();
    await sendEmail(email, "BRACU - New Code", `Code: ${code}`);
    res.json({ msg: "OTP resent" });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const login = async (req,res) => {
  try{
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(400).json({ msg: "Invalid credentials" });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "12h" });
    res.json({ msg: "Login", token, user: { id: user._id, userId: user.userId, name: user.name, email: user.email, role: user.role } });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const forgotPassword = async (req,res) => {
  try{
    const { email } = req.body;
    const user = await User.findOne({ email }); if (!user) return res.status(404).json({ msg: "No account" });
    const code = generateOtp(); const expiresAt = new Date(Date.now()+10*60*1000);
    await Otp.deleteMany({ email }); await Otp.create({ email, code, expiresAt });
    await sendEmail(email, "Password reset code", `Code: ${code}`);
    res.json({ msg: "OTP sent" });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const verifyResetOtp = async (req,res) => {
  try{
    const { email, otp } = req.body; const rec = await Otp.findOne({ email, code: otp });
    if (!rec) return res.status(400).json({ msg: "Invalid OTP" }); if (rec.expiresAt < new Date()) return res.status(400).json({ msg: "Expired" });
    const resetToken = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "15m" });
    await Otp.deleteOne({ _id: rec._id });
    res.json({ msg: "OK", resetToken });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const resetPassword = async (req,res) => {
  try{
    const { resetToken, newPassword } = req.body;
    let decoded; try { decoded = jwt.verify(resetToken, process.env.JWT_SECRET); } catch(e){ return res.status(400).json({ msg: "Invalid token" }); }
    const user = await User.findOne({ email: decoded.email }); if (!user) return res.status(404).json({ msg: "User not found" });
    user.passwordHash = await bcrypt.hash(newPassword,10); await user.save();
    res.json({ msg: "Password reset" });
  }catch(err){ res.status(500).json({ msg: "Server error" }); }
};

export const me = (req,res) => { res.json(req.user); };
