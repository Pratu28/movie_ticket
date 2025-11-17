// src/components/MovieCard.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function MovieCard({ movie }) {
  const navigate = useNavigate();

  // 🆕 Handle Seat Selection Navigation
  const handleSeatSelection = () => {
    // Navigate to the new seat selection page
    navigate(`/select-seats/${movie.id}`);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition duration-300">
      {/* Movie Poster */}
      <img
        src={movie.poster_url || "/placeholder.jpg"}
        alt={movie.title}
        className="w-full h-64 object-cover"
      />

      {/* Movie Details */}
      <div className="p-4">
        <h3 className="text-xl font-semibold mb-2">{movie.title}</h3>

        {/* Badges for Language & Format */}
        <div className="flex flex-wrap gap-2 mb-2">
          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            {movie.language}
          </span>
          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            {movie.format}
          </span>
        </div>

        {/* Showtimes */}
        <div className="flex flex-wrap gap-2 mb-2">
          {movie.showtimes.map((time, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
            >
              {time}
            </span>
          ))}
        </div>

        {/* Price */}
        <p className="text-gray-700 font-semibold mb-2">
          Price: ${movie.price}
        </p>

        {/* Description */}
        <p className="text-gray-600 mb-4">{movie.description}</p>

        {/* Buttons Section */}
        <div className="flex flex-col gap-2">
          {/* 🆕 Seat Selection Button */}
          <button
            className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-500 transition"
            onClick={handleSeatSelection}
          >
            Select Seats
          </button>

          {/* Existing Book Now Button (kept intact) */}
          <button
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-500 transition"
            onClick={() => (window.location.href = `/booking/${movie.id}`)}
          >
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
}
