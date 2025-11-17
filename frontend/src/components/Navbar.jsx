import { Link, useNavigate } from "react-router-dom";
import { getToken, removeToken } from "../services/auth";

export default function Navbar() {
  const token = getToken();
  const navigate = useNavigate();

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  return (
    <nav
      style={{
        background: "radial-gradient(circle at center, #0d0d0d 0%, #1a1a1a 60%, #250e2c 100%)",
        color: "#f7c2ca",
        padding: "15px 40px",
        boxShadow: "0 4px 25px rgba(246,165,192,0.3), inset 0 0 50px rgba(0,0,0,0.5)",
        position: "sticky",
        top: 0,
        zIndex: 50,
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "flex-start",
          alignItems: "center",
          gap: "15px",
        }}
      >
        {/* HOME */}
        <Link
          to="/"
          style={{
            background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
            color: "#250e2c",
            fontWeight: "700",
            padding: "8px 18px",
            borderRadius: "10px",
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #f6a5c0, #cc8db3)";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.boxShadow = "0 0 25px rgba(246,165,192,0.8)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #cc8db3, #f6a5c0)";
            e.currentTarget.style.color = "#250e2c";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(247,194,202,0.5)";
          }}
        >
          Home
        </Link>

        {/* LOGIN */}
        <Link
          to="/login"
          style={{
            background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
            color: "#250e2c",
            fontWeight: "700",
            padding: "8px 18px",
            borderRadius: "10px",
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #f6a5c0, #cc8db3)";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.boxShadow = "0 0 25px rgba(246,165,192,0.8)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #cc8db3, #f6a5c0)";
            e.currentTarget.style.color = "#250e2c";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(247,194,202,0.5)";
          }}
        >
          Login
        </Link>

        {/* SIGNUP */}
        <Link
          to="/signup"
          style={{
            background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
            color: "#250e2c",
            fontWeight: "700",
            padding: "8px 18px",
            borderRadius: "10px",
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
            transition: "all 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #f6a5c0, #cc8db3)";
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.boxShadow = "0 0 25px rgba(246,165,192,0.8)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = "linear-gradient(90deg, #cc8db3, #f6a5c0)";
            e.currentTarget.style.color = "#250e2c";
            e.currentTarget.style.boxShadow = "0 4px 20px rgba(247,194,202,0.5)";
          }}
        >
          Signup
        </Link>

        {/* After login → show Dashboard & Logout */}
        {token && (
          <>
            {/* DASHBOARD */}
            <Link
              to="/dashboard"
              style={{
                background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
                color: "#250e2c",
                fontWeight: "700",
                padding: "8px 18px",
                borderRadius: "10px",
                textDecoration: "none",
                boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
                transition: "all 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "linear-gradient(90deg, #f6a5c0, #cc8db3)";
                e.currentTarget.style.color = "#fff";
                e.currentTarget.style.boxShadow = "0 0 25px rgba(246,165,192,0.8)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "linear-gradient(90deg, #cc8db3, #f6a5c0)";
                e.currentTarget.style.color = "#250e2c";
                e.currentTarget.style.boxShadow = "0 4px 20px rgba(247,194,202,0.5)";
              }}
            >
              Dashboard
            </Link>

            {/* LOGOUT */}
            <button
              onClick={handleLogout}
              style={{
                background: "linear-gradient(90deg, #cc8db3, #f6a5c0)",
                color: "#250e2c",
                fontWeight: "700",
                padding: "8px 18px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 4px 20px rgba(247,194,202,0.5)",
                transition: "all 0.3s ease",
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.background = "linear-gradient(90deg, #f6a5c0, #cc8db3)";
                e.currentTarget.style.color = "#fff";
                e.currentTarget.style.boxShadow = "0 0 25px rgba(246,165,192,0.8)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.background = "linear-gradient(90deg, #cc8db3, #f6a5c0)";
                e.currentTarget.style.color = "#250e2c";
                e.currentTarget.style.boxShadow = "0 4px 20px rgba(247,194,202,0.5)";
              }}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
