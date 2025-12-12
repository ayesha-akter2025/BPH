import React, { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../api/axiosConfig";

export default function Login() {
  const navigate = useNavigate();
  const { loginAction } = useContext(AuthContext);

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      loginAction({ token: res.data.token, user: res.data.user });
      localStorage.setItem("userId", res.data.user.userId);

      if (res.data.user.role === "recruiter") {
        navigate("/jobs/manage");
      } else {
        // check profile
        const profileRes = await api.get("/auth/profile/status");
        if (profileRes.data.hasProfile) navigate(`/profile/view/${res.data.user.userId}`);
        else navigate("/create-profile");
      }
    } catch (err) {
      setError(err.response?.data?.msg || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Login</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label className="block mb-2">Email</label>
          <input name="email" type="email" value={form.email} onChange={handleChange} required className="w-full p-2 border mb-3" />
          <label className="block mb-2">Password</label>
          <input name="password" type="password" value={form.password} onChange={handleChange} required className="w-full p-2 border mb-4" />
          <div className="flex justify-between items-center mb-4">
            <Link to="/forgot-password" className="text-blue-600">Forgot Password?</Link>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Login</button>
          </div>
        </form>
        <p>Don't have an account? <Link to="/signup" className="text-blue-600">Sign Up</Link></p>
      </div>
    </div>
  );
}
