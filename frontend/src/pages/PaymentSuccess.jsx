import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Success() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state;

  if (!bookingData) {
    navigate("/");
    return null;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #250e2c, #837ab6, #9d85b6, #cc8db3, #f6a5c0, #f7c2ca)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Poppins', sans-serif",
        color: "#fff",
      }}
    >
      <div
        style={{
          background: "rgba(37, 14, 44, 0.9)",
          padding: "50px",
          borderRadius: "20px",
          boxShadow: "0 12px 40px rgba(247, 194, 202, 0.4)",
          width: "600px",
          textAlign: "center",
          border: "1px solid rgba(247,194,202,0.4)",
        }}
      >
        <h1
          style={{
            color: "#f7c2ca",
            fontSize: "36px",
            fontWeight: "800",
            marginBottom: "20px",
          }}
        >
          🎉 Payment Successful!
        </h1>
        <p style={{ color: "#f6a5c0", fontSize: "18px", marginBottom: "20px" }}>
          Your booking has been confirmed successfully.
        </p>

        <div
          style={{
            background: "rgba(255, 255, 255, 0.08)",
            borderRadius: "15px",
            padding: "20px",
            margin: "20px 0",
            textAlign: "left",
          }}
        >
          <p>
            <strong>Movie:</strong>{" "}
            <span style={{ color: "#f7c2ca" }}>
              {bookingData.movie_title || "N/A"}
            </span>
          </p>
          <p>
            <strong>Seats:</strong>{" "}
            <span style={{ color: "#f7c2ca" }}>
              {bookingData.selected_seats?.join(", ")}
            </span>
          </p>
          <p>
            <strong>Amount Paid:</strong>{" "}
            <span style={{ color: "#f7c2ca" }}>₹{bookingData.amount}</span>
          </p>
          <p>
            <strong>Payment ID:</strong>{" "}
            <span style={{ color: "#f7c2ca" }}>
              {bookingData.payment_id || "N/A"}
            </span>
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <span style={{ color: "#f7c2ca" }}>
              {bookingData.user_email || "demo@example.com"}
            </span>
          </p>
        </div>

        <button
          onClick={() => navigate("/")}
          style={{
            marginTop: "25px",
            padding: "14px 35px",
            borderRadius: "10px",
            background: "linear-gradient(90deg, #cc8db3, #f7c2ca)",
            color: "#000",
            border: "none",
            fontSize: "16px",
            fontWeight: "600",
            cursor: "pointer",
            transition: "all 0.3s ease",
            boxShadow: "0 6px 20px rgba(247,194,202,0.4)",
          }}
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}
