import axios from "axios";

const API = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * Request Interceptor
 * Attaches JWT token from localStorage to all API requests
 * Uses normalized "token" key for both admin and student
 */
API.interceptors.request.use(
  (config) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles 401 Unauthorized responses (token expired/invalid)
 * Clears all auth storage and redirects to login
 */
API.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      let redirectPath = "/login";

      if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed.role === "student") {
              redirectPath = "/student-login";
            }
          } catch {
            redirectPath = "/login";
          }
        }

        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
      }

      if (typeof document !== "undefined") {
        document.cookie = "token=; path=/; max-age=0";
        document.cookie = "user=; path=/; max-age=0";
      }

      if (typeof window !== "undefined") {
        window.location.href = redirectPath;
      }
    }
    return Promise.reject(error);
  }
);

export default API;
