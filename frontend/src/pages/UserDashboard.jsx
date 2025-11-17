import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

const UserDashboard = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const userEmail = user.email || "User";

  const fetchMovies = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/movies", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMovies(res.data);
    } catch (err) {
      console.error("Error fetching movies:", err);
      setError("Failed to load movies.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.logo}>🎥 Cinemagic</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <span style={{ fontSize: "15px", color: "#f7c2ca" }}>
            {userEmail.includes("@") ? userEmail.split("@")[0] : userEmail}
          </span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      <div style={styles.card}>
        <h2 style={styles.heading}>🍿 Now Showing</h2>
        <div style={styles.underline}></div>

        {loading && <p style={{ textAlign: "center", color: "#f7c2ca" }}>Loading movies...</p>}
        {error && <p style={{ color: "#f7c2ca", textAlign: "center" }}>{error}</p>}
        {!loading && movies.length === 0 && (
          <p style={{ color: "#ccc", textAlign: "center" }}>No movies yet.</p>
        )}

        <div style={styles.grid}>
          {movies.map((movie) => (
            <div
              key={movie.id}
              style={styles.movieCard}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-6px)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              <img src={movie.poster_url} alt={movie.title} style={styles.poster} />
              <h3 style={styles.movieTitle}>{movie.title}</h3>
              <p style={styles.desc}>
                {movie.description?.length > 60
                  ? movie.description.slice(0, 60) + "..."
                  : movie.description}
              </p>
              <Link to={`/booking/${movie.id}`}>
                <button style={styles.bookBtn}>🎟 Book Now</button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    background: "radial-gradient(circle at top, #0d0d0d 0%, #250e2c 80%, #837ab6 100%)",
    fontFamily: "'Inter', sans-serif",
    padding: "30px 20px",
    color: "#f7c2ca",
  },
  header: {
    width: "100%",
    maxWidth: "1200px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "rgba(37, 14, 44, 0.85)",
    padding: "15px 25px",
    borderRadius: "15px",
    marginBottom: "30px",
    boxShadow: "0 0 25px rgba(247,194,202,0.5)",
    border: "1px solid rgba(204,141,179,0.4)",
  },
  logo: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#f6a5c0",
    textShadow: "0 0 15px rgba(204,141,179,0.7)",
  },
  logoutBtn: {
    background: "linear-gradient(90deg, #cc8db3, #f6a5c0, #f7c2ca)",
    border: "none",
    color: "#250e2c",
    padding: "8px 18px",
    borderRadius: "12px",
    fontWeight: "700",
    cursor: "pointer",
    boxShadow: "0 0 15px rgba(247,194,202,0.4)",
    transition: "all 0.3s ease",
  },
  card: {
    width: "100%",
    maxWidth: "1200px",
    background: "rgba(37, 14, 44, 0.85)",
    borderRadius: "20px",
    padding: "40px",
    boxShadow: "0 0 40px rgba(247,194,202,0.5)",
    border: "1px solid rgba(204,141,179,0.4)",
    margin: "0 auto",
  },
  heading: {
    textAlign: "center",
    fontSize: "26px",
    fontWeight: "700",
    color: "#f6a5c0",
    textShadow: "0 0 15px rgba(204,141,179,0.6)",
  },
  underline: {
    width: "120px",
    height: "4px",
    background: "linear-gradient(90deg, #cc8db3, #f6a5c0, #f7c2ca)",
    borderRadius: "5px",
    margin: "10px auto 30px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "25px",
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
    borderRadius: "10px",
    objectFit: "cover",
    boxShadow: "0 0 10px rgba(247,194,202,0.4)",
  },
  movieTitle: {
    color: "#f6a5c0",
    fontSize: "18px",
    fontWeight: "600",
    margin: "12px 0 6px",
  },
  desc: {
    fontSize: "14px",
    color: "#f7c2ca",
    minHeight: "40px",
  },
  bookBtn: {
    width: "100%",
    padding: "12px",
    marginTop: "10px",
    borderRadius: "12px",
    border: "none",
    fontWeight: "700",
    cursor: "pointer",
    background: "linear-gradient(90deg, #cc8db3, #f6a5c0, #f7c2ca)",
    color: "#250e2c",
    boxShadow: "0 0 15px rgba(247,194,202,0.4)",
    transition: "all 0.3s ease",
  },
};

export default UserDashboard;
