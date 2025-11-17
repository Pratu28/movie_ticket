import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000", // ✅ backend URL
});

// ✅ Existing APIs (unchanged)
export const getMovies = () => api.get("/movies");
export const getMovieById = (id) => api.get(`/movies/${id}`);

// ✅ FIX: Convert seat array to string before sending to backend
export const bookTicket = (data) => {
  const formattedData = {
    ...data,
    seats: Array.isArray(data.seats) ? data.seats.join(",") : data.seats,
  };
  return api.post("/bookings", formattedData);
};

export const getUserBookings = () => api.get("/bookings/me");

// ✅ NEW: Get bookings by user ID (for profile/dashboard)
export const getBookingsByUserId = (userId) =>
  api.get(`/bookings/user/${userId}`);

// ✅ Optional helper for cancel or manage bookings (future use)
export const cancelBooking = (bookingId) => api.delete(`/bookings/${bookingId}`);

// ✅ Auto-attach token if user is logged in (optional but recommended)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ✅ NEW: Razorpay-related APIs
export const createOrder = (amount) => api.post("/payment/create-order", { amount });

export const verifyPayment = (data) => api.post("/payment/verify", data);

export default api;
