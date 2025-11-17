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
  const [totalPrice, setTotalPrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const socketRef = useRef(null);

  const API_BASE = process.env.REACT_APP_API_BASE || "http://127.0.0.1:8000";

  // Fetch movie details
  useEffect(() => {
    getMovieById(id)
      .then((res) => setMovie(res.data))
      .catch((err) => console.error(err));
  }, [id]);

  // Fetch already booked seats
  useEffect(() => {
    const fetchBookedSeats = async () => {
      try {
        const res = await axios.get(`${API_BASE}/bookings/${id}/booked-seats`);
        if (Array.isArray(res.data)) setBookedSeats(res.data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchBookedSeats();
  }, [id, API_BASE]);

  // WebSocket connection for live seat updates
  useEffect(() => {
    if (!movie) return;
    const ws = new WebSocket(`${API_BASE.replace(/^http/, "ws")}/ws/bookings/${id}`);
    socketRef.current = ws;

    ws.onopen = () => console.log("WebSocket connected for movie:", id);
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.status === "success" && data.seat_id) {
        setBookedSeats((prev) => [...new Set([...prev, data.seat_id])]);
      }
    };
    ws.onclose = () => console.log("WebSocket disconnected");

    return () => ws.close();
  }, [id, API_BASE, movie]);

  // Calculate total price
  useEffect(() => {
    const price = movie?.price || 150;
    setTotalPrice(selectedSeats.length * price);
  }, [selectedSeats, movie]);

  // Toggle seat selection
  const toggleSeat = (seatId) => {
    if (bookedSeats.includes(seatId)) return;
    setSelectedSeats((prev) =>
      prev.includes(seatId) ? prev.filter((s) => s !== seatId) : [...prev, seatId]
    );
  };

  // Confirm booking & navigate to payment
  const handleBooking = async () => {
    const user = getUser();
    if (!user) {
      alert("Please log in first!");
      navigate("/login");
      return;
    }
    if (selectedSeats.length === 0) {
      alert("Select at least one seat.");
      return;
    }

    // Send selected seats via WebSocket (optional for live update)
    selectedSeats.forEach((seat) => {
      socketRef.current.send(JSON.stringify({
        user_id: user.id,
        seat_id: seat,
      }));
    });

    // Navigate to payment page
    navigate("/payment", {
      state: {
        movie_id: movie.id,
        movie_title: movie.title,
        selected_seats: selectedSeats,
        amount: totalPrice,
        user_email: user.email,
        user_name: user.name,
      },
    });
  };

  if (!movie) return <div>Loading movie details...</div>;

  // Dynamic seating layout
  const rows = movie?.seating_layout?.rows || ["A", "B", "C", "D", "E"];
  const cols = movie?.seating_layout?.cols || 8;

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h1>{movie.title}</h1>
      <p>{movie.description}</p>

      <h3>Select Seats</h3>
      {rows.map((row) => (
        <div key={row} style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          {Array.from({ length: cols }).map((_, i) => {
            const seatId = `${row}${i + 1}`;
            const isSelected = selectedSeats.includes(seatId);
            const isBooked = bookedSeats.includes(seatId);
            return (
              <button
                key={seatId}
                disabled={isBooked}
                onClick={() => toggleSeat(seatId)}
                style={{
                  width: "40px",
                  height: "40px",
                  background: isBooked ? "#555" : isSelected ? "#f7c2ca" : "#9370db33",
                  color: isSelected ? "#000" : "#fff",
                  border: "1px solid #9d85b6",
                  borderRadius: "8px",
                  cursor: isBooked ? "not-allowed" : "pointer",
                }}
              >
                {seatId}
              </button>
            );
          })}
        </div>
      ))}

      <h3>Total: ₹{totalPrice}</h3>
      <button onClick={handleBooking} disabled={loading}>
        {loading ? "Processing..." : "Proceed to Payment"}
      </button>
    </div>
  );
}
