import React, { useEffect, useState } from "react";
import axios from "axios";

export default function AdminDashboard() {
  const BASE_URL = "http://127.0.0.1:8000/movies/";

  const [movies, setMovies] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    duration: "",
    poster_url: "",
    genre: "",
    language: "",
    rating: "",
    release_date: "",
    cast: "",
    director: "",
    trailer_url: "",
  });

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    try {
      const res = await axios.get(BASE_URL);
      setMovies(res.data);
    } catch (err) {
      console.error("Error fetching movies:", err);
      alert("Failed to load movies. Please check backend connection.");
    }
  };

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const parseDurationToMinutes = (value) => {
    if (!value) return null;
    const s = String(value).trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const h = s.match(/(\d+)\s*h/);
    const m = s.match(/(\d+)\s*m/);
    return (h ? parseInt(h[1]) * 60 : 0) + (m ? parseInt(m[1]) : 0);
  };

  const handleAddMovie = async (e) => {
    e.preventDefault();
    const durationMinutes = parseDurationToMinutes(formData.duration);
    const payload = { ...formData, duration: durationMinutes };
    try {
      await axios.post(BASE_URL, payload, {
        headers: { "Content-Type": "application/json" },
      });
      alert("✅ Movie added successfully!");
      setFormData({
        title: "",
        description: "",
        duration: "",
        poster_url: "",
        genre: "",
        language: "",
        rating: "",
        release_date: "",
        cast: "",
        director: "",
        trailer_url: "",
      });
      fetchMovies();
    } catch (err) {
      console.error("Error adding movie:", err);
      alert("❌ Failed to add movie.");
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎬 Admin Dashboard</h2>
        <p style={styles.subtitle}>Add and manage movies</p>

        <form onSubmit={handleAddMovie}>
          {[
            "title",
            "genre",
            "language",
            "rating",
            "release_date",
            "description",
            "duration",
            "poster_url",
            "cast",
            "director",
            "trailer_url",
          ].map((field) =>
            field === "description" ? (
              <textarea
                key={field}
                name={field}
                placeholder="Movie Description"
                value={formData[field]}
                onChange={handleChange}
                style={styles.input}
              />
            ) : (
              <input
                key={field}
                name={field}
                placeholder={
                  field === "release_date"
                    ? "Release Date"
                    : field.replace("_", " ").toUpperCase()
                }
                type={field === "release_date" ? "date" : "text"}
                value={formData[field]}
                onChange={handleChange}
                style={styles.input}
              />
            )
          )}

          <button type="submit" style={styles.button}>
            ➕ Add Movie
          </button>
        </form>

        <h3 style={styles.subheading}>🎞 Current Movies</h3>
        <div style={styles.movieGrid}>
          {movies.length === 0 ? (
            <p style={{ textAlign: "center", color: "#f7c2ca" }}>No movies yet.</p>
          ) : (
            movies.map((movie) => (
              <div
                key={movie.id}
                style={styles.movieCard}
                onMouseOver={(e) =>
                  (e.currentTarget.style.transform = "scale(1.05)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              >
                <img
                  src={movie.poster_url}
                  alt={movie.title}
                  style={styles.poster}
                />
                <h4 style={styles.movieTitle}>{movie.title}</h4>
                <p style={styles.description}>{movie.description}</p>
                <p style={styles.duration}>
                  <b>⏱</b> {movie.duration} min
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background:
      "radial-gradient(circle at top, #0d0d0d 0%, #250e2c 80%, #837ab6 100%)",
    fontFamily: "'Inter', sans-serif",
    padding: "30px 20px",
    color: "#f7c2ca",
  },
  card: {
    width: "100%",
    maxWidth: "900px",
    background: "rgba(37, 14, 44, 0.85)",
    borderRadius: "20px",
    padding: "35px 40px",
    boxShadow: "0 0 40px rgba(247,194,202,0.5)",
    border: "1px solid rgba(204,141,179,0.4)",
  },
  title: {
    fontSize: "34px",
    fontWeight: "800",
    color: "#f6a5c0",
    textShadow: "0 0 20px rgba(204,141,179,0.6)",
    textAlign: "center",
    marginBottom: "8px",
  },
  subtitle: {
    fontSize: "15px",
    color: "#f7c2ca",
    marginBottom: "30px",
    textAlign: "center",
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    marginBottom: "12px",
    borderRadius: "10px",
    border: "1px solid rgba(247,194,202,0.4)",
    backgroundColor: "#1e0f23",
    color: "#f7c2ca",
    fontSize: "15px",
    outline: "none",
    transition: "0.3s",
  },
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(90deg, #cc8db3, #f6a5c0, #f7c2ca)",
    color: "#250e2c",
    fontSize: "17px",
    fontWeight: "700",
    border: "none",
    borderRadius: "12px",
    cursor: "pointer",
    marginTop: "10px",
    boxShadow: "0 4px 15px rgba(247,194,202,0.3)",
    transition: "all 0.3s ease",
  },
  subheading: {
    fontSize: "24px",
    color: "#f6a5c0",
    textAlign: "center",
    marginTop: "40px",
    textShadow: "0 0 15px rgba(204,141,179,0.5)",
  },
  movieGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "25px",
    marginTop: "25px",
  },
  movieCard: {
    background: "rgba(37,14,44,0.85)",
    borderRadius: "15px",
    padding: "15px",
    boxShadow: "0 0 20px rgba(247,194,202,0.3)",
    textAlign: "center",
    transition: "transform 0.3s ease",
  },
  poster: {
    width: "100%",
    height: "260px",
    objectFit: "cover",
    borderRadius: "10px",
    marginBottom: "10px",
    boxShadow: "0 0 10px rgba(247,194,202,0.4)",
  },
  movieTitle: {
    fontSize: "18px",
    color: "#f7c2ca",
    fontWeight: "600",
  },
  description: {
    fontSize: "14px",
    color: "#f6a5c0",
    minHeight: "40px",
  },
  duration: {
    fontSize: "14px",
    color: "#f7c2ca",
  },
};
