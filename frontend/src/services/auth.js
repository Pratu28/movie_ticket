const BASE_URL = "http://127.0.0.1:8000/auth";

export const loginUser = async (data) => {
  try {
    const res = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) return { success: false, error: result.detail || "Login failed" };

    // Save user info from backend
    const user = result.user;
    setToken(result.access_token);
    setUser(user);
    localStorage.setItem("is_admin", user.is_admin ? "true" : "false");

    return {
      success: true,
      token: result.access_token,
      is_admin: user.is_admin,
      user_id: user.id,
      user,
    };
  } catch (err) {
    console.error("Login error:", err);
    return { success: false, error: "Could not connect to backend" };
  }
};

export const verifyOtp = async (email, otp) => {
  try {
    const res = await fetch(`${BASE_URL}/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, otp }),
    });

    const result = await res.json();
    if (!res.ok) return { success: false, error: result.detail || "OTP failed" };

    const user = result.user;
    setToken(result.access_token);
    setUser(user);
    localStorage.setItem("is_admin", user.is_admin ? "true" : "false");

    return { success: true, token: result.access_token, is_admin: user.is_admin, user_id: user.id, user };
  } catch (err) {
    console.error("OTP error:", err);
    return { success: false, error: "Could not connect to backend" };
  }
};

// Token helpers
export const setToken = (token) => localStorage.setItem("token", token);
export const getToken = () => localStorage.getItem("token");
export const removeToken = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("is_admin");
};

// User helpers
export const setUser = (userObj) => localStorage.setItem("user", JSON.stringify(userObj));
export const getUser = () => {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  console.log("🧠 getUser():", user);
  return user;
};
