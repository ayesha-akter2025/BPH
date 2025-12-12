import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || localStorage.getItem("pendingResetEmail");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");

  if (!email) {
    return <div className="min-h-screen flex items-center justify-center">Error: No email provided.</div>;
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/verify-reset-otp", { email, otp });
      setResetToken(res.data.resetToken);
      setStep(2);
      localStorage.removeItem("pendingResetEmail");
    } catch (err) {
      setError(err.response?.data?.msg || "Invalid OTP");
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/auth/reset-password", { resetToken, newPassword });
      alert("Success! Login with your new password.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to reset");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-2xl font-bold mb-4">Reset Password</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        {step === 1 ? (
          <form onSubmit={handleVerifyOtp}>
            <p className="mb-3">Enter the code sent to <strong>{email}</strong></p>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} required className="w-full p-2 border mb-3" />
            <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Verify Code</button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <p className="mb-3">Create a new password</p>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required className="w-full p-2 border mb-3" />
            <button type="submit" className="w-full bg-green-600 text-white py-2 rounded">Change Password</button>
          </form>
        )}
      </div>
    </div>
  );
}
