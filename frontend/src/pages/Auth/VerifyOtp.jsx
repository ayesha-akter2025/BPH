import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email] = useState(location.state?.email || localStorage.getItem("pendingEmail") || "");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/verify-otp", { email, otp });
      localStorage.removeItem("pendingEmail");
      alert("Verification successful! You can now login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.msg || "Verification failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-2">Verify Email</h2>
        <p className="text-sm text-gray-600 mb-4">Enter the 6-digit code sent to <strong>{email}</strong></p>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={handleSubmit}>
          <input type="text" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0,6))} maxLength={6} required className="w-full p-3 text-center text-2xl border mb-4" />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Verify</button>
        </form>
      </div>
    </div>
  );
}
