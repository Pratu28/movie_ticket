// src/pages/ConfirmBooking.jsx
import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function ConfirmBooking() {
  const location = useLocation();
  const navigate = useNavigate();
  const { movieId, selectedSeats } = location.state || {};

  if (!movieId || !selectedSeats) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <h2 className="text-lg font-semibold text-gray-700">
          No booking details found.
        </h2>
        <button
          onClick={() => navigate("/")}
          className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          Go Home
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100 py-10">
      <div className="bg-white p-6 rounded-xl shadow-md w-96 text-center">
        <h1 className="text-2xl font-bold mb-4">Booking Summary</h1>
        <p className="text-gray-600 mb-2">Movie ID: {movieId}</p>
        <p className="text-gray-600 mb-4">
          Seats: {selectedSeats.join(", ")}
        </p>
        <button
          onClick={() => navigate("/")}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
        >
          Done
        </button>
      </div>
    </div>
  );
}
