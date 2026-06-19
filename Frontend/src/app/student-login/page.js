"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, GraduationCap, LockKeyhole, UserRound } from "lucide-react";
import { studentLogin } from "../../services/studentAuthService";
import { useAuth } from "../../context/AuthContext";

export default function StudentLoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    rollNumber: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      if (!formData.rollNumber || formData.rollNumber.trim().length < 2) {
        setMessage("Please provide a valid roll number or email");
        setLoading(false);
        return;
      }
      if (!formData.password || formData.password.length < 8) {
        setMessage("Password must be at least 8 characters");
        setLoading(false);
        return;
      }

      const data = await studentLogin(formData);

      if (data.token && data.user) {
        login(data.user, data.token);
        router.replace("/student-dashboard");
      } else {
        setMessage("Login failed: Invalid response");
        setLoading(false);
      }
    } catch (error) {
      setMessage(
        error.response
          ? error.response.data?.message || "Login Failed"
          : "Cannot connect to backend. Please start the backend server on port 5000."
      );
      setLoading(false);
    }
  };

  return (
    <div className="auth-3d-shell relative min-h-screen overflow-hidden px-4 py-8 text-white">
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-5xl items-center gap-8 lg:grid-cols-[0.85fr_1fr]">
        <section className="auth-card-3d auth-panel-3d relative hidden overflow-hidden rounded-lg border border-white/12 bg-slate-950/68 p-7 backdrop-blur-2xl lg:block">
          <div className="grid h-14 w-14 place-items-center rounded-lg bg-amber-300 text-amber-950">
            <GraduationCap size={26} />
          </div>
          <h2 className="mt-8 text-3xl font-semibold">Student workspace</h2>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Track assigned tasks, submit updates, and stay aligned with department milestones.
          </p>
          <div className="mt-8 grid gap-3">
            {["Assignments", "Milestones", "Reviews"].map((label, index) => (
              <div key={label} className="rounded-lg border border-white/10 bg-white/[0.06] p-4 shadow-2xl">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200">{label}</span>
                  <span className="text-amber-200">{index + 3}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="auth-cube absolute -right-6 bottom-9 h-24 w-24 rounded-lg border border-white/12 bg-white/[0.07]" />
        </section>

        <section className="auth-card-3d auth-panel-3d-right relative z-10 mx-auto w-full max-w-md overflow-hidden rounded-lg border border-white/12 bg-slate-950/78 p-7 backdrop-blur-2xl sm:p-8">
          <div className="mb-7">
            <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-amber-200 hover:text-amber-100">
              <ArrowLeft size={16} />
              Back to Portal
            </Link>
          </div>

          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-lg bg-amber-300 text-amber-950 shadow-[0_18px_38px_rgba(245,158,11,0.25)]">
              <GraduationCap size={30} />
            </div>
            <h1 className="text-4xl font-semibold text-white">Student Login</h1>
            <p className="mt-3 text-sm leading-6 text-slate-300">Access your task dashboard and submissions.</p>
          </div>

          {message && (
            <div className="mb-5 rounded-lg border border-amber-300/30 bg-amber-300/10 p-3 text-center text-sm font-medium text-amber-100">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <UserRound className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type="text"
                name="rollNumber"
                placeholder="Roll Number or Email"
                value={formData.rollNumber}
                onChange={handleChange}
                className="auth-field-3d w-full rounded-lg border border-white/10 bg-white/[0.055] px-4 py-3 pl-12 text-white outline-none placeholder:text-slate-500 focus:border-amber-300 focus:ring-1 focus:ring-amber-300"
                required
              />
            </div>

            <div className="relative">
              <LockKeyhole className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="auth-field-3d w-full rounded-lg border border-white/10 bg-white/[0.055] px-4 py-3 pl-12 pr-12 text-white outline-none placeholder:text-slate-500 focus:border-amber-300 focus:ring-1 focus:ring-amber-300"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-amber-200"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="auth-button-3d w-full rounded-lg bg-amber-400 py-4 font-bold text-slate-950 hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging In..." : "Student Login"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
