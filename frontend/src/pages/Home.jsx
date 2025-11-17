import React, { useState, useEffect } from "react";

export default function Home() {
  const [showIntro, setShowIntro] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFadeOut(true), 2000);
    const timer = setTimeout(() => setShowIntro(false), 3000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(timer);
    };
  }, []);

  const introContainer = {
    height: "100vh",
    background: "radial-gradient(circle at top, #0d0d0d, #1a1a1a, #250e2c)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "column",
    color: "#f6a5c0",
    fontFamily: "'Inter', sans-serif",
    textAlign: "center",
    transition: "opacity 1s ease, transform 1s ease",
    opacity: fadeOut ? 0 : 1,
    transform: fadeOut ? "scale(0.8)" : "scale(1.2)",
    boxShadow: "inset 0 0 100px rgba(0,0,0,0.5)", // subtle vignette
  };

  const mainContainer = {
    minHeight: "100vh",
    background: "radial-gradient(circle at center, #0d0d0d 0%, #1a1a1a 60%, #250e2c 100%)",
    color: "#f7c2ca",
    fontFamily: "'Inter', sans-serif",
    padding: "50px 80px",
    transition: "opacity 1s ease",
    overflowX: "hidden",
    boxShadow: "inset 0 0 120px rgba(0,0,0,0.6)", // cinematic depth
  };

  const titleStyle = {
    fontSize: "54px",
    fontWeight: "800",
    marginBottom: "20px",
    color: "#f6a5c0",
    textShadow: "0 0 35px rgba(246,165,192,0.9), 0 0 60px rgba(255, 255, 255, 0.1)", // cinematic glow
    letterSpacing: "2px",
  };

  const sectionTitleStyle = {
    fontSize: "32px",
    fontWeight: "700",
    textAlign: "left",
    margin: "60px 0 30px",
    color: "#f7c2ca",
    textShadow: "0 0 20px rgba(204,141,179,0.6)",
  };

  const movieGrid = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-start",
    gap: "25px",
  };

  const movieCard = {
    background: "rgba(37,14,44,0.85)",
    borderRadius: "14px",
    boxShadow: "0 0 30px rgba(247,194,202,0.5), 0 0 60px rgba(0,0,0,0.3)",
    width: "220px",
    overflow: "hidden",
    textAlign: "center",
    transition: "transform 0.3s, box-shadow 0.3s",
    cursor: "pointer",
    paddingBottom: "15px",
    backdropFilter: "blur(6px)", // glass effect
    border: "1px solid rgba(156, 133, 182, 0.3)",
  };

  const movieImg = {
    width: "100%",
    height: "320px",
    objectFit: "cover",
    borderBottom: "1px solid rgba(156, 133, 182, 0.2)",
  };

  const movieTitle = {
    padding: "12px",
    fontWeight: "600",
    color: "#f7c2ca",
    textShadow: "0 0 8px rgba(247,194,202,0.6)",
  };

  const buttonStyle = {
    padding: "12px 25px",
    fontSize: "16px",
    fontWeight: "600",
    color: "#250e2c",
    background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    textDecoration: "none",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
  };

  const handleMouseOver = (e) => {
    e.currentTarget.style.transform = "scale(1.05)";
    e.currentTarget.style.boxShadow = "0 0 35px rgba(246,165,192,0.8), 0 0 70px rgba(0,0,0,0.4)";
  };

  const handleMouseOut = (e) => {
    e.currentTarget.style.transform = "scale(1)";
    e.currentTarget.style.boxShadow = "0 0 30px rgba(247,194,202,0.5), 0 0 60px rgba(0,0,0,0.3)";
  };

  const handleBookNow = () => {
    alert("⚠️ Please login or signup to book tickets!");
  };

  return (
    <>
      {showIntro ? (
        <div style={introContainer}>
          <h1 style={titleStyle}>🎬 Welcome to CineMagic 🎥</h1>
        </div>
      ) : (
        <div style={mainContainer}>
          {/* New Releases */}
          <h2 style={sectionTitleStyle}>New Releases</h2>
          <div style={movieGrid}>
            {[
              {
                title: "Paradise",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/the-paradise-et00436621-1741094191.jpg",
              },
              {
                title: "Toxic",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/toxic-a-fairy-tale-for-grown-ups-et00378770-1742796590.jpg",
              },
            ].map((movie, idx) => (
              <div
                key={idx}
                style={movieCard}
                onMouseOver={handleMouseOver}
                onMouseOut={handleMouseOut}
              >
                <img src={movie.img} alt={movie.title} style={movieImg} />
                <div style={movieTitle}>{movie.title}</div>
                <button style={buttonStyle} onClick={handleBookNow}>
                  Book Now
                </button>
              </div>
            ))}
          </div>

          {/* Trending */}
          <h2 style={sectionTitleStyle}>Trending</h2>
          <div style={movieGrid}>
            {[
              {
                title: "Avatar",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/avatar-fire-and-ash-et00407893-1753776293.jpg",
              },
              {
                title: "BRAT",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/brat-et00463090-1758642017.jpg",
              },
              {
                title: "Rajasaab",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/the-raja-saab-et00383697-1750072273.jpg",
              },
            ].map((movie, idx) => (
              <div
                key={idx}
                style={movieCard}
                onMouseOver={handleMouseOver}
                onMouseOut={handleMouseOut}
              >
                <img src={movie.img} alt={movie.title} style={movieImg} />
                <div style={movieTitle}>{movie.title}</div>
                <button style={buttonStyle} onClick={handleBookNow}>
                  Book Now
                </button>
              </div>
            ))}
          </div>

          {/* Popular */}
          <h2 style={sectionTitleStyle}>Popular</h2>
          <div style={movieGrid}>
            {[
              {
                title: "Haunted",
                img: "https://assets-in.bmscdn.com/iedb/movies/images/mobile/thumbnail/xlarge/haunted-3d-ghosts-of-the-past-et00442151-1757323813.jpg",
              },
              {
                title: "The Dark Knight",
                img: "https://m.media-amazon.com/images/I/91KkWf50SoL._AC_UF1000,1000_QL80_.jpg",
              },
            ].map((movie, idx) => (
              <div
                key={idx}
                style={movieCard}
                onMouseOver={handleMouseOver}
                onMouseOut={handleMouseOut}
              >
                <img src={movie.img} alt={movie.title} style={movieImg} />
                <div style={movieTitle}>{movie.title}</div>
                <button style={buttonStyle} onClick={handleBookNow}>
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
