import API from "./api";

/**
 * Admin Registration
 * Backend returns: { token, user: { id, name, email, role: "admin", ... } }
 * 
 * User object structure:
 * {
 *   id: string,
 *   name: string,
 *   email: string,
 *   mobile: string,
 *   collegeName: string,
 *   department: string,
 *   role: "admin"
 * }
 */
export const registerUser = async (userData) => {
  const response = await API.post("/auth/register", userData);
  // Ensure role is included
  if (response.data.user && !response.data.user.role) {
    response.data.user.role = "admin";
  }
  return response.data;
};

/**
 * Admin Login
 * Backend returns: { token, user: { id, name, email, role: "admin", ... } }
 */
export const loginUser = async (userData) => {
  const response = await API.post("/auth/login", userData);
  // Ensure role is included
  if (response.data.user && !response.data.user.role) {
    response.data.user.role = "admin";
  }
  return response.data;
};

/**
 * Get Admin Profile (Protected)
 */
export const getProfile = async () => {
  const response = await API.get("/auth/profile");
  return response.data;
};

/**
 * Update Admin Profile (Protected)
 */
export const updateProfile = async (profileData) => {
  const response = await API.put("/auth/profile", profileData);
  return response.data;
};

/**
 * Change Admin Password (Protected)
 */
export const changePassword = async (passwordData) => {
  const response = await API.put("/auth/change-password", passwordData);
  return response.data;
};
