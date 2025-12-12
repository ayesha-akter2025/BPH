import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/forgot-password", { email });
      localStorage.setItem("pendingResetEmail", email);
      alert("OTP sent to your email!");
      navigate("/reset-password", { state: { email } });
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to send OTP.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Forgot Password</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="your.email@g.bracu.ac.bd" className="w-full p-2 border mb-4" />
          <button type="submit" className="w-full bg-orange-600 text-white py-2 rounded">Send Reset Code</button>
        </form>
        <p className="mt-3"><Link to="/login" className="text-blue-600">Back to login</Link></p>
      </div>
    </div>
  );
}
