import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/signup", form);
      localStorage.setItem("pendingEmail", form.email);
      alert("Verification code sent to your email!");
      navigate("/verify-otp", { state: { email: form.email } });
    } catch (err) {
      setError(err.response?.data?.msg || "Signup failed. Try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Sign Up</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className="block mb-2">Full Name</label>
          <input name="name" value={form.name} onChange={handleChange} required className="w-full p-2 border mb-3" />
          <label className="block mb-2">Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full p-2 border mb-1" />
          <p className="text-xs text-gray-500 mb-3">Students must use @g.bracu.ac.bd</p>
          <label className="block mb-2">Password</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} required minLength={6} className="w-full p-2 border mb-3" />
          <label className="block mb-2">Role</label>
          <select name="role" value={form.role} onChange={handleChange} className="w-full p-2 border mb-4">
            <option value="student">Student</option>
            <option value="recruiter">Recruiter/Company</option>
          </select>
          <button type="submit" className="w-full bg-green-600 text-white py-2 rounded">Send OTP</button>
        </form>
        <p className="mt-3">Already registered? <Link to="/login" className="text-blue-600">Login</Link></p>
      </div>
    </div>
  );
}
