"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const AuthContext = createContext(null);

/**
 * AuthContext Provider
 * 
 * Manages authentication state with normalized storage:
 * - localStorage.token (JWT)
 * - localStorage.user (user object with role)
 * 
 * Handles backward compatibility with old storage keys:
 * - localStorage.studentToken (deprecated)
 * - localStorage.student (deprecated)
 * 
 * Syncs storage with cookies for middleware access
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Helper: Set cookies for middleware to access
  const setCookies = (token, userData) => {
    if (typeof document === "undefined") return;
    
    // Set token cookie
    if (token) {
      document.cookie = `token=${token}; path=/; max-age=${3600}`; // 1 hour
    }
    
    // Set user cookie
    if (userData) {
      const userJson = JSON.stringify(userData);
      document.cookie = `user=${encodeURIComponent(userJson)}; path=/; max-age=${3600}`; // 1 hour
    }
  };

  // Helper: Clear cookies
  const clearCookies = () => {
    if (typeof document === "undefined") return;
    document.cookie = "token=; path=/; max-age=0";
    document.cookie = "user=; path=/; max-age=0";
  };

  // Helper: Migrate old storage keys to new format
  const migrateOldKeys = () => {
    try {
      const oldStudentToken = localStorage.getItem("studentToken");
      const oldStudent = localStorage.getItem("student");
      
      if (oldStudentToken && oldStudent) {
        const studentData = JSON.parse(oldStudent);
        
        // Normalize to new format
        const normalizedUser = {
          id: studentData.id,
          name: studentData.name,
          email: studentData.email,
          mobile: studentData.mobile,
          semester: studentData.semester,
          rollNumber: studentData.rollNumber,
          role: "student",
        };
        
        localStorage.setItem("token", oldStudentToken);
        localStorage.setItem("user", JSON.stringify(normalizedUser));
        
        // Remove old keys
        localStorage.removeItem("studentToken");
        localStorage.removeItem("student");
        
        return { token: oldStudentToken, user: normalizedUser };
      }
    } catch (err) {
      console.error("Migration error:", err);
    }
    return null;
  };

  // Initialize auth on component mount
  useEffect(() => {
    const checkAuth = () => {
      try {
        // Try to migrate old keys first
        const migrated = migrateOldKeys();
        if (migrated) {
          setUser(migrated.user);
          setCookies(migrated.token, migrated.user);
          setLoading(false);
          return;
        }
        
        // Check new normalized keys
        const storedToken = localStorage.getItem("token");
        const storedUser = localStorage.getItem("user");
        
        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setCookies(storedToken, parsedUser);
        } else {
          setUser(null);
          clearCookies();
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
        setUser(null);
        clearCookies();
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);

  /**
   * Login method
   * Stores token and user in localStorage with normalized keys
   * Also sets cookies for middleware access
   */
  const login = (userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setCookies(token, userData);
    setUser(userData);
  };

  /**
   * Logout method
   * Clears all auth-related storage (old and new keys)
   * Clears cookies
   * Redirects to appropriate login page based on role
   */
  const logout = () => {
    const role = user?.role;
    
    // Clear normalized keys
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    
    // Clear old deprecated keys for backward compatibility
    localStorage.removeItem("studentToken");
    localStorage.removeItem("student");
    
    // Clear cookies
    clearCookies();
    
    // Clear context
    setUser(null);
    
    // Redirect to appropriate login
    if (role === "student") {
      router.push("/student-login");
    } else {
      router.push("/login");
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
