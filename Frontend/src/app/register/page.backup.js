"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    collegeName: "",
    department: "",
    password: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const [notification, setNotification] = useState({
    message: "",
    type: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const showNotification = (message, type = "error") => {
    setNotification({ message, type });

    setTimeout(() => {
      setNotification({
        message: "",
        type: "",
      });
    }, 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const {
      name,
      email,
      mobile,
      collegeName,
      department,
      password,
      confirmPassword,
    } = formData;

    if (
      !name ||
      !email ||
      !mobile ||
      !collegeName ||
      !department ||
      !password ||
      !confirmPassword
    ) {
      showNotification("Please fill all fields.");
      return;
    }

    if (password.length < 6) {
      showNotification(
        "Password must be at least 6 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      showNotification("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser({
        name,
        email,
        mobile,
        collegeName,
        department,
        password,
      });

      // Automatically log in the user
      if (data.token && data.user) {
        login(data.user, data.token);
      }

      showNotification(
        "Admin Registration Successful! Redirecting...",
        "success"
      );

      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Registration failed";

      showNotification(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
        {notification.message && (
          <div
            className={`mb-5 p-3 rounded-xl text-center text-sm font-medium ${
              notification.type === "success"
                ? "bg-green-500/20 text-green-400"
                : "bg-red-500/20 text-red-400"
            }`}
          >
            {notification.message}
          </div>
        )}

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">
            Transportation Department
          </h1>

          <p className="text-gray-400 mt-2">
            Admin Registration Portal
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={formData.email}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="text"
            name="mobile"
            placeholder="Mobile Number"
            value={formData.mobile}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="text"
            name="collegeName"
            placeholder="College Name"
            value={formData.collegeName}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="text"
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            className="w-full p-3 rounded-xl bg-white/[0.05] border border-white/10 text-white"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-bold hover:opacity-90 transition"
          >
            {loading
              ? "Creating Admin..."
              : "Register Admin"}
          </button>

        </form>

        <div className="text-center mt-6 text-gray-400 text-sm">

          Already have an account?{" "}

          <Link
            href="/login"
            className="text-cyan-400 hover:underline"
          >
            Sign In
          </Link>

        </div>

      </div>

    </div>
  );
}