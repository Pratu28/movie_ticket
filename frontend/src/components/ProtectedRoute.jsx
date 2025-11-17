import React from "react";
import { Navigate } from "react-router-dom";

// allowedRoles: array like ["user"] or ["admin"]
export default function ProtectedRoute({ allowedRoles, children }) {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");
  const isAdminFlag = localStorage.getItem("is_admin"); // ✅ added
  const user = storedUser ? JSON.parse(storedUser) : {};

  // Determine role safely
  const userRole =
    isAdminFlag === "true" || user.is_admin ? "admin" : "user";

  // 🚫 Not logged in at all
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // 🚫 Role not allowed
  if (!allowedRoles.includes(userRole)) {
    return userRole === "admin" ? (
      <Navigate to="/admin-dashboard" replace />
    ) : (
      <Navigate to="/user-dashboard" replace />
    );
  }

  // ✅ Access granted
  return children;
}
