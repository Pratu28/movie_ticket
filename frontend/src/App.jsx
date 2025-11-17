// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Movies from "./pages/Movies";
import MovieDetails from "./pages/MovieDetails";
import Booking from "./pages/Booking";
import MyBookings from "./pages/MyBookings";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import UserDashboard from "./pages/UserDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

// ⬇️ NEW IMPORTS FOR SEAT SELECTION FEATURE
import SeatSelection from "./pages/SeatSelection";
import ConfirmBooking from "./pages/ConfirmBooking";

// ✅ NEW IMPORTS ADDED (as requested)
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentFailure from "./pages/PaymentFailure";

// ✅ ➕ Added Payment Page Import
import Payment from "./pages/Payment";

// ✅ Helper to always get correct boolean from localStorage
const getIsAdmin = () => localStorage.getItem("is_admin") === "true";

function App() {
  // ✅ Optional: can log this during testing
  console.log("Current user is_admin:", getIsAdmin());

  return (
    <Router>
      <Navbar />
      <main className="min-h-screen bg-gray-50 p-4">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/movies" element={<Movies />} />
          <Route path="/movies/:id" element={<MovieDetails />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes for Users */}
          <Route
            path="/booking/:id"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <Booking />
              </ProtectedRoute>
            }
          />

          <Route
            path="/select-seats/:movieId"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <SeatSelection />
              </ProtectedRoute>
            }
          />
          <Route
            path="/confirm-booking"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <ConfirmBooking />
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-bookings"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <MyBookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/user-dashboard"
            element={
              <ProtectedRoute allowedRoles={["user"]}>
                <UserDashboard />
              </ProtectedRoute>
            }
          />

          {/* Protected Routes for Admin */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ✅ ➕ Added Payment Route */}
          <Route path="/payment" element={<Payment />} />

          {/* ✅ Fallback route */}
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </Router>
  );
}

export default App;
