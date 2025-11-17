import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { setToken } from "../services/auth";

const BASE_URL = "http://localhost:8000";

export default function Signup() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [otp, setOtp] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();
      if (!res.ok) {
        setError(result.detail || "Signup failed");
      } else {
        setStep(2);
      }
    } catch {
      setError("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email, otp }),
      });

      const result = await res.json();
      if (!res.ok) {
        setError(result.detail || "OTP verification failed");
      } else {
        setToken(result.access_token);
        navigate("/user-dashboard");
      }
    } catch {
      setError("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {step === 1 ? (
          <>
            <h2 style={styles.title}>Create Your Account</h2>
            <p style={styles.subtitle}>Sign up to book your next show</p>
            {error && <p style={styles.error}>{error}</p>}
            <form onSubmit={handleSignup}>
              <input style={styles.input} name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
              <input style={styles.input} name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
              <input style={styles.input} name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} required />
              <input style={styles.input} name="password" type="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
              <button style={styles.button} type="submit" disabled={loading}>
                {loading ? "Signing Up..." : "Signup"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 style={styles.title}>Verify OTP</h2>
            <p style={styles.subtitle}>Enter the 6-digit OTP sent to your email</p>
            {error && <p style={styles.error}>{error}</p>}
            <form onSubmit={handleOtpVerify}>
              <input
                style={styles.input}
                placeholder="6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                maxLength={6}
                required
              />
              <button style={styles.button} type="submit" disabled={loading}>
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

// --- Cinematic Styles ---
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "radial-gradient(circle at top, #0d0d0d 0%, #250e2c 80%, #837ab6 100%)",
    fontFamily: "'Inter', sans-serif",
    color: "#f7c2ca",
    overflowX: "hidden",
  },
  card: {
    background: "rgba(37, 14, 44, 0.85)",
    borderRadius: "20px",
    padding: "45px 40px",
    width: "100%",
    maxWidth: "420px",
    margin: "0 auto", // <-- added for perfect centering
    boxShadow: "0 0 40px rgba(247,194,202,0.5), 0 0 60px rgba(131,122,182,0.3)",
    textAlign: "center",
    backdropFilter: "blur(12px)",
    border: "1px solid rgba(204,141,179,0.5)",
    transition: "all 0.4s ease",
  },
  title: {
    fontSize: "32px",
    fontWeight: "800",
    color: "#f6a5c0",
    marginBottom: "12px",
    textShadow: "0 0 15px rgba(204,141,179,0.8), 0 0 25px rgba(247,194,202,0.6)",
    letterSpacing: "1px",
  },
  subtitle: {
    fontSize: "16px",
    color: "#f7c2ca",
    marginBottom: "30px",
    textShadow: "0 0 8px rgba(204,141,179,0.5)",
  },
  input: {
    width: "100%",
    padding: "14px 16px",
    marginBottom: "18px",
    borderRadius: "10px",
    border: "1px solid #9d85b6",
    background: "rgba(37, 14, 44, 0.85)",
    color: "#f6a5c0",
    fontSize: "16px",
    outline: "none",
    boxShadow: "0 0 8px rgba(204,141,179,0.3)",
    transition: "all 0.3s ease",
  },
  button: {
    width: "100%",
    padding: "16px",
    background: "linear-gradient(90deg, #cc8db3, #837ab6, #f6a5c0)",
    color: "#fff",
    fontSize: "17px",
    fontWeight: "700",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    boxShadow: "0 0 20px rgba(247,194,202,0.6), 0 0 30px rgba(131,122,182,0.5)",
  },
  error: {
    color: "#f7c2ca",
    background: "rgba(246, 165, 192, 0.15)",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "15px",
    fontSize: "14px",
    textShadow: "0 0 5px rgba(204,141,179,0.5)",
  },
};
