"use client";

import Link from "next/link";
import { useState } from "react";
import { Activity, ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [notification, setNotification] = useState({
    message: "",
    type: "",
  });

  const router = useRouter();
  const { login } = useAuth();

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

    if (!formData.email.trim() || !formData.password) {
      showNotification("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const data = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (data?.token && data?.user) {
        login(data.user, data.token);

        if (data.user.role === "student" || data.user.isStudent) {
          router.replace("/student-dashboard");
        } else {
          router.replace("/dashboard");
        }
      } else {
        showNotification("Login failed: Invalid response");
        setLoading(false);
      }
    } catch (error) {
      const message = error?.response
        ? error.response?.data?.message || "Invalid email or password"
        : "Cannot connect to backend. Please start the backend server on port 5000.";

      showNotification(message);
      setLoading(false);
    }
  };

  return (
    <div className="auth-3d-shell relative min-h-screen overflow-hidden px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center gap-8 lg:grid-cols-[1fr_0.9fr]">
        <section className="relative z-10 hidden lg:block">
          <AuthPreview />
        </section>

        <section className="auth-card-3d auth-panel-3d-right relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-lg border border-white/12 bg-slate-950/78 p-7 backdrop-blur-2xl sm:p-8">
          {notification.message && (
            <div
              className={`mb-5 rounded-lg border p-3 text-center text-sm font-medium ${
                notification.type === "success"
                  ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-200"
                  : "border-rose-300/30 bg-rose-400/10 text-rose-200"
              }`}
            >
              {notification.message}
            </div>
          )}

          <div className="mb-7">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-teal-200 hover:text-teal-100">
              <ArrowLeft size={16} />
              Back to Portal
            </Link>
          </div>

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-lg bg-teal-300 text-slate-950 shadow-[0_18px_38px_rgba(20,184,166,0.28)]">
              <ShieldCheck size={28} />
            </div>
            <h1 className="text-4xl font-semibold">Welcome Back</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Enter your admin credentials to access FleetFlow.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-slate-400">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type="email"
                  name="email"
                  placeholder="john@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="auth-field-3d w-full rounded-lg border border-white/10 bg-white/[0.055] px-4 py-3 pl-12 text-white outline-none placeholder:text-slate-500 focus:border-teal-300 focus:ring-1 focus:ring-teal-300"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase text-slate-400">Password</label>
              <div className="relative">
                <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="auth-field-3d w-full rounded-lg border border-white/10 bg-white/[0.055] px-4 py-3 pl-12 pr-12 text-white outline-none placeholder:text-slate-500 focus:border-teal-300 focus:ring-1 focus:ring-teal-300"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-teal-200"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="auth-button-3d w-full rounded-lg bg-teal-400 py-4 font-bold text-slate-950 hover:bg-teal-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Authenticating..." : "Access Secure Portal"}
            </button>
          </form>

          <div className="mt-8 text-center text-sm text-slate-400">
            New to the portal?{" "}
            <Link href="/register" className="font-semibold text-amber-200 hover:text-amber-100">
              Create Account
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function AuthPreview() {
  return (
    <div className="auth-card-3d auth-panel-3d relative mx-auto max-w-xl overflow-hidden rounded-lg border border-white/12 bg-slate-950/68 p-7 backdrop-blur-2xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase text-teal-200">Operations Deck</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Live control view</h2>
        </div>
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-amber-300 text-amber-950">
          <Activity size={22} />
        </div>
      </div>
      <div className="grid gap-4">
        {[
          ["Route Review", "86%", "bg-teal-300", "86%"],
          ["Student Tasks", "42", "bg-amber-300", "62%"],
          ["Submissions", "18", "bg-rose-300", "44%"],
        ].map(([label, value, color, width]) => (
          <div key={label} className="rounded-lg border border-white/10 bg-white/[0.06] p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-200">{label}</span>
              <span className="text-slate-400">{value}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div className={`h-full rounded-full ${color}`} style={{ width }} />
            </div>
          </div>
        ))}
      </div>
      <div className="auth-cube absolute -right-7 bottom-10 h-24 w-24 rounded-lg border border-white/12 bg-white/[0.07]" />
    </div>
  );
}
