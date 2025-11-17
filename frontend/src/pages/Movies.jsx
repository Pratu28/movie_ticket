import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Movies() {
  const navigate = useNavigate();

  const [movies] = useState([
    {
      id: 1,
      title: "Avatar 2",
      poster_url:
        "https://c4.wallpaperflare.com/wallpaper/7/32/867/avatar-forest-avatar-2-pandora-entertainment-movies-hd-art-wallpaper-preview.jpg",
      language: "English",
      format: "3D",
      showtimes: ["10:00 AM", "1:00 PM", "4:00 PM"],
      price: 1200,
      description: "Epic science fiction adventure in the world of Pandora.",
    },
    {
      id: 2,
      title: "Inception",
      poster_url:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRn_gXc2vOISybgTzWouYOox6WgEsGtpUjXPzyk4BP600ofhT4k9Caj-NeI0n2XeN0Qrc&usqp=CAU",
      language: "English",
      format: "IMAX",
      showtimes: ["11:00 AM", "2:00 PM", "5:00 PM"],
      price: 1000,
      description: "A mind-bending thriller exploring dreams within dreams.",
    },
    {
      id: 3,
      title: "Spider-Man: No Way Home",
      poster_url:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR23HIc0jPzjhNa4nUBjL3mNWlYdVH2tnVARFA-f01zq3CvwwtmqVcrnHmTgDqRM3xcaIk&usqp=CAU",
      language: "English",
      format: "2D",
      showtimes: ["12:00 PM", "3:00 PM", "6:00 PM"],
      price: 1100,
      description:
        "Peter Parker faces multiverse challenges in this action-packed film.",
    },
  ]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #000000, #1a1a1a, #0a0a0a)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'Inter', sans-serif",
        padding: "60px 20px",
      }}
    >
      <div
        style={{
          background: "rgba(20, 20, 20, 0.95)",
          padding: "40px",
          borderRadius: "25px",
          boxShadow: "0 15px 40px rgba(255,215,0,0.3)",
          width: "100%",
          maxWidth: "1200px",
        }}
      >
        <h2
          style={{
            fontSize: "36px",
            fontWeight: "800",
            textAlign: "center",
            marginBottom: "40px",
            color: "#FFD700",
            textShadow: "0 0 15px rgba(255,215,0,0.5)",
          }}
        >
          Now Showing 🍿
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "25px",
          }}
        >
          {movies.map((movie) => (
            <div
              key={movie.id}
              style={{
                background: "rgba(30,30,30,0.9)",
                borderRadius: "20px",
                overflow: "hidden",
                boxShadow: "0 8px 25px rgba(255,215,0,0.2)",
                transition: "all 0.3s ease",
                cursor: "pointer",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "translateY(-6px)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              <img
                src={movie.poster_url}
                alt={movie.title}
                style={{
                  width: "100%",
                  height: "320px",
                  objectFit: "cover",
                  borderBottom: "2px solid #FFD700",
                }}
              />
              <div style={{ padding: "20px" }}>
                <h3
                  style={{
                    fontSize: "20px",
                    fontWeight: "700",
                    marginBottom: "10px",
                    color: "#FFD700",
                  }}
                >
                  {movie.title}
                </h3>
                <p style={{ color: "#bbb", fontSize: "14px", marginBottom: "10px" }}>
                  {movie.description}
                </p>
                <p
                  style={{
                    fontWeight: "600",
                    color: "#FFD700",
                    marginBottom: "10px",
                  }}
                >
                  🎬 {movie.language} | {movie.format}
                </p>
                <p style={{ color: "#ccc", marginBottom: "15px" }}>
                  💰 Rs {movie.price}
                </p>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "15px",
                  }}
                >
                  {movie.showtimes.map((time, idx) => (
                    <span
                      key={idx}
                      style={{
                        background: "linear-gradient(90deg, #FFD700, #B8860B)",
                        color: "#000",
                        padding: "6px 12px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        fontWeight: "600",
                      }}
                    >
                      {time}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => navigate(`/movies/${movie.id}`)}
                  style={{
                    width: "100%",
                    padding: "12px",
                    background: "linear-gradient(90deg, #FFD700, #B8860B)",
                    color: "#000",
                    fontSize: "16px",
                    fontWeight: "700",
                    border: "none",
                    borderRadius: "12px",
                    cursor: "pointer",
                    transition: "0.3s",
                    boxShadow: "0 4px 15px rgba(255,215,0,0.4)",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.background =
                      "linear-gradient(90deg, #B8860B, #FFD700)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.background =
                      "linear-gradient(90deg, #FFD700, #B8860B)")
                  }
                >
                  Book Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
