import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingData = location.state;

  if (!bookingData) {
    navigate("/");
    return null;
  }

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    const res = await loadRazorpayScript();
    if (!res) {
      alert("Razorpay SDK failed to load");
      return;
    }

    try {
      const orderRes = await fetch(
        "http://127.0.0.1:8000/api/payment/create-order",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: bookingData.amount }),
        }
      );

      if (!orderRes.ok) throw new Error("Failed to create order");
      const orderData = await orderRes.json();

      const options = {
        key: "rzp_test_Rf6hnIbg5m1TYg",
        amount: orderData.amount,
        currency: orderData.currency,
        name: "🎥 Cinemagic",
        description: "Payment for your ticket",
        order_id: orderData.order_id,
        prefill: {
          name: bookingData.user_name || "Movie User",
          email: bookingData.user_email || "demo@example.com",
          contact: "9999999999",
        },
        theme: { color: "#f7c2ca" },
        handler: async function (response) {
          const verifyRes = await fetch(
            "http://127.0.0.1:8000/api/payment/verify",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                user_email: bookingData.user_email,
                movie_id: bookingData.movie_id,
                selected_seats: bookingData.selected_seats,
                amount: bookingData.amount,
              }),
            }
          );

          if (verifyRes.ok) {
            navigate("/success", {
              state: {
                ...bookingData,
                payment_id: response.razorpay_payment_id,
              },
            });
          } else {
            alert("Payment verification failed");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
      alert("Something went wrong during payment!");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background:
          "linear-gradient(135deg, #250e2c, #837ab6, #9d85b6, #cc8db3, #f6a5c0, #f7c2ca)",
        fontFamily: "'Poppins', sans-serif",
        padding: "20px",
        color: "#f7c2ca",
      }}
    >
      <div
        style={{
          background: "rgba(37, 14, 44, 0.9)",
          borderRadius: "20px",
          padding: "40px 35px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 0 25px rgba(246,165,192,0.5)",
          border: "1px solid rgba(247,194,202,0.3)",
          textAlign: "center",
        }}
      >
        <h2
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "#f6a5c0",
            marginBottom: "10px",
            textShadow: "0 0 12px rgba(247,194,202,0.6)",
          }}
        >
          Payment Page
        </h2>
        <p
          style={{
            fontSize: "15px",
            color: "#f7c2ca",
            marginBottom: "25px",
          }}
        >
          Complete your booking securely
        </p>
        <p style={{ fontSize: "16px", color: "#f7c2ca", marginBottom: "12px" }}>
          Amount: <strong>₹{bookingData.amount}</strong>
        </p>
        <p style={{ fontSize: "16px", color: "#f7c2ca", marginBottom: "25px" }}>
          Seats: <strong>{bookingData.selected_seats.join(", ")}</strong>
        </p>
        <button
          style={{
            width: "100%",
            padding: "14px",
            background: "linear-gradient(90deg, #cc8db3, #f6a5c0, #f7c2ca)",
            color: "#250e2c",
            fontSize: "17px",
            fontWeight: "700",
            border: "none",
            borderRadius: "12px",
            cursor: "pointer",
            boxShadow: "0 4px 15px rgba(247,194,202,0.4)",
            transition: "all 0.3s ease",
          }}
          onClick={handlePayment}
        >
          Proceed to Pay
        </button>
      </div>
    </div>
  );
}
