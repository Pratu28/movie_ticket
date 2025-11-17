import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getMovieById } from "../services/api";
import { getUser } from "../services/auth";
import axios from "axios";

export default function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [pricePerSeat, setPricePerSeat] = useState(150);
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);

  // 🎬 Fetch movie details
  useEffect(() => {
    getMovieById(id)
      .then((res) => setMovie(res.data))
      .catch((err) => console.error("Error fetching movie:", err));
  }, [id]);

  // 🎟 Fetch already booked seats
  useEffect(() => {
    const fetchBookedSeats = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/bookings/${id}/booked-seats`
        );
        if (Array.isArray(res.data)) setBookedSeats(res.data);
      } catch (error) {
        console.error("Error fetching booked seats:", error);
      }
    };
    fetchBookedSeats();
  }, [id]);

  // 🌐 WebSocket connection (Fixed URL)
  useEffect(() => {
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/bookings/${id}`);
    socketRef.current = ws;

    ws.onopen = () => console.log("🟢 WebSocket connected for movie:", id);
    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.status === "success") {
          setBookedSeats((prev) => [...new Set([...prev, data.seat_id])]);
        }
      } catch (err) {
        console.error("WebSocket message error:", err);
      }
    };
    ws.onclose = () => console.log("🔴 WebSocket disconnected");
    return () => ws.close();
  }, [id]);

  // 💰 Total price calculation
  useEffect(() => {
    setTotalPrice(selectedSeats.length * pricePerSeat);
  }, [selectedSeats, pricePerSeat]);

  // 🎫 Seat selection toggle
  const toggleSeat = (seatId) => {
    if (bookedSeats.includes(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId)
        ? prev.filter((s) => s !== seatId)
        : [...prev, seatId]
    );
  };

  // ✅ Booking and navigate to payment
  const handleBooking = async () => {
    const user = getUser();
    if (!user) {
      alert("⚠️ Please log in first!");
      navigate("/login");
      return;
    }
    if (selectedSeats.length === 0) {
      alert("🎟️ Please select at least one seat.");
      return;
    }

    try {
      setLoading(true);

      for (const seat of selectedSeats) {
        const payload = {
          user_id: user.id || user.user_id || user?.data?.id,
          movie_id: parseInt(id),
          seat_id: seat,
          status: "pending",
        };
        socketRef.current.send(JSON.stringify(payload));
      }

      const totalAmount = selectedSeats.length * pricePerSeat;

      navigate("/payment", {
        state: {
          movie_id: movie.id,
          movie_title: movie.title,
          selected_seats: selectedSeats,
          amount: totalAmount,
          user_email: user.email,
          user_name: user.name,
        },
      });
      setSelectedSeats([]);
    } catch (error) {
      console.error("❌ Booking error:", error);
      alert("❌ Booking failed! Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!movie)
    return (
      <div style={styles.loading}>
        Loading movie details...
      </div>
    );

  const rows = ["A", "B", "C", "D", "E"];
  const cols = 8;

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>{movie.title}</h1>
        <p style={styles.subtitle}>{movie.description}</p>

        <div style={styles.seatSection}>
          <p style={styles.sectionTitle}>Select Your Seats</p>

          <div style={styles.seatLayout}>
            {rows.map((row) => (
              <div key={row} style={styles.seatRow}>
                {Array.from({ length: cols }).map((_, i) => {
                  const seatId = `${row}${i + 1}`;
                  const isSelected = selectedSeats.includes(seatId);
                  const isBooked = bookedSeats.includes(seatId);
                  return (
                    <button
                      key={seatId}
                      onClick={() => toggleSeat(seatId)}
                      disabled={isBooked}
                      style={{
                        ...styles.seat,
                        ...(isSelected ? styles.selectedSeat : {}),
                        ...(isBooked ? styles.bookedSeat : {}),
                      }}
                    >
                      {seatId}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div style={styles.screenLabel}>SCREEN</div>
          <div style={styles.screenBar}></div>
        </div>

        <div style={styles.bookingInfo}>
          <p style={styles.priceText}>
            Price per seat: <span style={styles.goldText}>₹{pricePerSeat}</span>
          </p>
          <p style={styles.totalText}>Total: ₹{totalPrice}</p>
          <button
            onClick={handleBooking}
            disabled={loading}
            style={{
              ...styles.button,
              ...(loading ? styles.disabledButton : {}),
            }}
          >
            {loading ? "Processing..." : "Confirm Booking & Pay"}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    background:
      "linear-gradient(135deg, #250e2c, #837ab6, #9d85b6, #cc8db3, #f6a5c0, #f7c2ca)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    color: "#fff",
    padding: "40px",
    fontFamily: "'Poppins', sans-serif",
  },
  card: {
    background: "rgba(37, 14, 44, 0.9)",
    borderRadius: "20px",
    padding: "40px",
    boxShadow: "0 12px 40px rgba(247, 194, 202, 0.4)",
    textAlign: "center",
    width: "900px",
  },
  title: { fontSize: "40px", color: "#f7c2ca" },
  subtitle: { color: "#f6a5c0", marginBottom: "25px" },
  seatSection: { marginBottom: "40px" },
  seatLayout: { display: "inline-block" },
  seatRow: { display: "flex", justifyContent: "center", gap: "10px" },
  seat: {
    width: "45px",
    height: "45px",
    borderRadius: "10px",
    border: "2px solid #9d85b6",
    background: "rgba(147, 112, 219, 0.2)",
    color: "#fff",
    cursor: "pointer",
  },
  selectedSeat: {
    background: "#f7c2ca",
    color: "#000",
    border: "2px solid #cc8db3",
  },
  bookedSeat: {
    background: "rgba(100, 100, 100, 0.6)",
    color: "#ccc",
    cursor: "not-allowed",
  },
  screenLabel: { marginTop: "35px", color: "#f6a5c0", fontStyle: "italic" },
  screenBar: {
    width: "250px",
    height: "6px",
    background:
      "linear-gradient(90deg, rgba(247,194,202,0.8), rgba(255,255,255,0.7), rgba(247,194,202,0.8))",
    borderRadius: "10px",
    margin: "10px auto",
  },
  bookingInfo: { marginTop: "30px" },
  priceText: { fontSize: "16px", color: "#f6a5c0" },
  totalText: { fontSize: "20px", color: "#f7c2ca" },
  button: {
    marginTop: "20px",
    padding: "14px 35px",
    borderRadius: "10px",
    background: "linear-gradient(90deg, #cc8db3, #f7c2ca)",
    border: "none",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
  },
  disabledButton: { opacity: 0.6, cursor: "not-allowed" },
  loading: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "linear-gradient(135deg, #250e2c, #837ab6, #9d85b6, #cc8db3, #f6a5c0, #f7c2ca)",
    color: "#f7c2ca",
  },
};
