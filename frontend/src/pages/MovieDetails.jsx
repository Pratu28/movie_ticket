import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);

  // Simulated movie data (later you can fetch from backend)
  const allMovies = [
    {
      id: 1,
      title: "Avatar 2",
      poster_url: "https://via.placeholder.com/500x700",
      language: "English",
      format: "3D",
      duration: "3h 12m",
      rating: "PG-13",
      price: 1200,
      description: "An epic science fiction adventure set in the world of Pandora. Jake Sully and Neytiri navigate challenges as they protect their family and their planet.",
      showtimes: ["10:00 AM", "1:00 PM", "4:00 PM"]
    },
    {
      id: 2,
      title: "Inception",
      poster_url: "https://via.placeholder.com/500x700",
      language: "English",
      format: "IMAX",
      duration: "2h 28m",
      rating: "PG-13",
      price: 1000,
      description: "A mind-bending thriller exploring dreams within dreams. Dom Cobb, a skilled thief, steals secrets from within the subconscious mind.",
      showtimes: ["11:00 AM", "2:00 PM", "5:00 PM"]
    },
    {
      id: 3,
      title: "Spider-Man: No Way Home",
      poster_url: "https://via.placeholder.com/500x700",
      language: "English",
      format: "2D",
      duration: "2h 30m",
      rating: "PG-13",
      price: 1100,
      description: "Peter Parker faces multiverse challenges as villains from other universes arrive. A thrilling Marvel adventure packed with emotion and action.",
      showtimes: ["12:00 PM", "3:00 PM", "6:00 PM"]
    }
  ];

  useEffect(() => {
    const found = allMovies.find((m) => m.id === parseInt(id));
    setMovie(found);
  }, [id]);

  if (!movie) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white bg-gradient-to-br from-purple-600 to-blue-600">
        <h2 className="text-3xl font-bold mb-4">Movie Not Found</h2>
        <button
          onClick={() => navigate("/movies")}
          className="bg-white text-purple-700 font-semibold px-6 py-2 rounded-lg shadow-md hover:bg-purple-100 transition-all"
        >
          Back to Movies
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-700 to-indigo-800 text-white flex flex-col items-center py-12 px-6">
      <div className="max-w-5xl w-full bg-white text-gray-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row">
        {/* Left - Poster */}
        <div className="md:w-1/2">
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right - Details */}
        <div className="md:w-1/2 p-8 flex flex-col justify-between">
          <div>
            <h1 className="text-4xl font-extrabold mb-3 text-purple-800">
              {movie.title}
            </h1>
            <p className="text-gray-600 mb-4 italic">{movie.description}</p>

            <div className="space-y-2 mb-6">
              <p><strong>Language:</strong> {movie.language}</p>
              <p><strong>Format:</strong> {movie.format}</p>
              <p><strong>Duration:</strong> {movie.duration}</p>
              <p><strong>Rating:</strong> {movie.rating}</p>
              <p><strong>Ticket Price:</strong> ₹{movie.price}</p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-purple-700 mb-2">
                Available Showtimes:
              </h3>
              <div className="flex flex-wrap gap-3">
                {movie.showtimes.map((time, index) => (
                  <span
                    key={index}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer hover:bg-purple-700 transition-all"
                  >
                    {time}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8">
            <button
              onClick={() => navigate(`/booking/${movie.id}`)}
              className="w-full bg-purple-700 hover:bg-purple-800 text-white font-bold py-3 rounded-xl transition-all shadow-md"
            >
              Proceed to Booking
            </button>
          </div>
        </div>
      </div>

      <button
        onClick={() => navigate("/movies")}
        className="mt-8 text-white font-semibold underline hover:text-gray-200 transition-all"
      >
        ← Back to Movies
      </button>
    </div>
  );
}
