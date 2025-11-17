import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import axios from "axios"; // ✅ For API calls

export default function SeatSelection() {
  const { movieId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // ✅ If showtimeId is passed from previous page (state)
  const showtimeId = location.state?.showtimeId || null;

  const rows = 5;
  const cols = 8;
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [bookedSeats, setBookedSeats] = useState([]); // ✅ Dynamic seats

  // 🟢 NEW STATE: For WebSocket
  const [socket, setSocket] = useState(null);

  // ✅ Fetch booked seats from backend (showtime > movie fallback)
  useEffect(() => {
    const fetchBookedSeats = async () => {
      try {
        let res;

        if (showtimeId) {
          res = await axios.get(
            `http://127.0.0.1:8000/bookings/${showtimeId}/booked-seats`
          );
        } else {
          res = await axios.get(
            `http://127.0.0.1:8000/bookings/movie/${movieId}/booked-seats`
          );
        }

        setBookedSeats(res.data || []);
      } catch (err) {
        console.error("❌ Error fetching booked seats:", err);
        setBookedSeats([]);
      }
    };

    fetchBookedSeats();
  }, [movieId, showtimeId]);

  // 🟢 NEW: WebSocket connection for live seat updates
  useEffect(() => {
    const ws = new WebSocket("ws://127.0.0.1:8000/ws/booking");

    ws.onopen = () => console.log("✅ Connected to WebSocket booking channel");

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "seat_update") setBookedSeats(data.bookedSeats || []);
      } catch (e) {
        console.warn("⚠️ Non-JSON message:", event.data);
      }
    };

    ws.onclose = () => console.log("❌ WebSocket connection closed");

    setSocket(ws);
    return () => ws.close();
  }, []);

  const toggleSeat = (seatId) => {
    if (bookedSeats.includes(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat.");
      return;
    }

    try {
      const user_id = 1; // Replace with actual logged-in user ID
      const movie_id = parseInt(movieId);

      for (const seat of selectedSeats) {
        const payload = {
          user_id,
          movie_id,
          seat_id: seat.toString(),
          status: "confirmed",
          showtime_id: showtimeId || null,
        };

        await axios.post("http://127.0.0.1:8000/bookings/", payload);

        if (socket && socket.readyState === WebSocket.OPEN) {
          socket.send(
            JSON.stringify({
              type: "seat_booked",
              seat_id: seat,
              movie_id,
              showtime_id: showtimeId,
            })
          );
        }
      }

      alert("✅ Booking confirmed successfully!");
      setIsConfirmed(true);

      let res;
      if (showtimeId) {
        res = await axios.get(
          `http://127.0.0.1:8000/bookings/${showtimeId}/booked-seats`
        );
      } else {
        res = await axios.get(
          `http://127.0.0.1:8000/bookings/movie/${movieId}/booked-seats`
        );
      }
      setBookedSeats(res.data || []);
    } catch (err) {
      console.error("❌ Booking failed:", err.response?.data || err.message);
      alert(
        err.response?.data?.detail ||
          "Something went wrong while confirming booking."
      );
    }
  };

  const handleProceedToPayment = () => {
    navigate(`/payment/${movieId}`, {
      state: { movieId, showtimeId, selectedSeats },
    });
  };

  // 🎟️ Seat grid generation
  const seatGrid = [];
  for (let r = 0; r < rows; r++) {
    const rowLetter = String.fromCharCode(65 + r);
    const rowSeats = [];
    for (let c = 1; c <= cols; c++) {
      const seatId = `${rowLetter}${c}`;
      const isBooked = bookedSeats.includes(seatId);
      const isSelected = selectedSeats.includes(seatId);

      rowSeats.push(
        <button
          key={seatId}
          onClick={() => toggleSeat(seatId)}
          disabled={isBooked}
          style={{
            width: "40px",
            height: "40px",
            margin: "4px",
            borderRadius: "6px",
            border: "1px solid #ccc",
            fontSize: "12px",
            fontWeight: 500,
            cursor: isBooked ? "not-allowed" : "pointer",
            backgroundColor: isBooked
              ? "#a1a1a1"
              : isSelected
              ? "#6b46c1"
              : "#e2e8f0",
            color: isBooked ? "#f0f0f0" : isSelected ? "#fff" : "#374151",
            boxShadow: isSelected ? "0 0 8px rgba(107,70,193,0.7)" : "none",
            transform: isSelected ? "scale(1.05)" : "scale(1)",
            transition: "all 0.2s ease",
          }}
        >
          {seatId}
        </button>
      );
    }
    seatGrid.push(
      <div key={r} style={{ display: "flex", justifyContent: "center" }}>
        {rowSeats}
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background:
          "linear-gradient(135deg, #250e2c, #837ab6, #9d85b6, #cc8db3, #f6a5c0, #f7c2ca)",
        padding: "40px 20px",
        fontFamily: "'Poppins', sans-serif",
        color: "#f7c2ca",
      }}
    >
      <div
        style={{
          background: "rgba(37, 14, 44, 0.9)",
          borderRadius: "20px",
          padding: "30px",
          width: "100%",
          maxWidth: "600px",
          boxShadow: "0 0 30px rgba(246,165,192,0.5)",
          border: "1px solid rgba(247,194,202,0.3)",
        }}
      >
        <h1
          style={{
            fontSize: "28px",
            fontWeight: "700",
            color: "#f7c2ca",
            textAlign: "center",
            marginBottom: "20px",
            textShadow: "0 0 10px rgba(247,194,202,0.5)",
          }}
        >
          Select Your Seats
        </h1>

        <div style={{ display: "flex", flexDirection: "column", marginBottom: "20px" }}>
          {seatGrid}
        </div>

        {/* Legend */}
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "20px",
            marginBottom: "20px",
            fontSize: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "16px", height: "16px", background: "#e2e8f0", borderRadius: "4px", border: "1px solid #ccc" }}></div>
            <span>Available</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "16px", height: "16px", background: "#6b46c1", borderRadius: "4px" }}></div>
            <span>Selected</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{ width: "16px", height: "16px", background: "#a1a1a1", borderRadius: "4px" }}></div>
            <span>Booked</span>
          </div>
        </div>

        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#f6a5c0", marginBottom: "10px" }}>
            Selected Seats:{" "}
            {selectedSeats.length > 0 ? (
              <span style={{ fontWeight: 600, color: "#6b46c1" }}>
                {selectedSeats.join(", ")}
              </span>
            ) : (
              "None"
            )}
          </p>

          {!isConfirmed && (
            <button
              onClick={handleConfirm}
              style={{
                background: "linear-gradient(90deg, #22c55e, #16a34a)",
                color: "#fff",
                padding: "10px 20px",
                borderRadius: "10px",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 10px rgba(34,197,94,0.5)",
                transition: "all 0.3s ease",
                marginBottom: "10px",
              }}
            >
              Confirm Booking
            </button>
          )}

          {isConfirmed && (
            <div style={{ marginTop: "10px" }}>
              <p style={{ color: "#22c55e", fontWeight: 600, marginBottom: "8px" }}>
                ✅ Seats confirmed successfully!
              </p>
              <button
                onClick={handleProceedToPayment}
                style={{
                  background: "linear-gradient(90deg, #6b46c1, #9d85b6)",
                  color: "#fff",
                  padding: "10px 20px",
                  borderRadius: "10px",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 4px 10px rgba(107,70,193,0.5)",
                  transition: "all 0.3s ease",
                }}
              >
                Proceed to Payment
              </button>
            </div>
          )}
        </div>
      </div>

      <footer style={{ marginTop: "30px", fontSize: "12px", color: "#ccc" }}>
        © 2025 Movie Ticket Booking. All rights reserved.
      </footer>
    </div>
  );
}
