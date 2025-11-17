import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyOTP } from "../services/auth";

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const email = location.state?.email;

  // If email is missing, show error and link to signup
  if (!email) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="bg-white p-8 rounded shadow-md w-full max-w-md text-center">
          <h1 className="text-2xl font-bold mb-6">Verify OTP</h1>
          <div className="bg-red-100 text-red-700 p-2 rounded mb-4">
            Email not found. Please start the signup process again.
          </div>
          <button
            className="bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition"
            onClick={() => navigate("/signup")}
          >
            Go to Signup
          </button>
        </div>
      </div>
    );
  }

  const validateOtp = (value) => {
    return /^\d{6}$/.test(value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateOtp(otp)) {
      setError("OTP must be a 6-digit number");
      return;
    }

    setLoading(true);
    try {
      await verifyOTP({ email, otp });
      alert("OTP verified successfully! You can now login.");
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.detail || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-center">Verify OTP</h1>
        {error && <div className="bg-red-100 text-red-700 p-2 rounded mb-4">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            className="w-full border p-2 rounded"
            maxLength={6}
            pattern="\d{6}"
            disabled={loading}
          />
          <button
            type="submit"
            className={`w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>
      </div>
    </div>
  );
}
