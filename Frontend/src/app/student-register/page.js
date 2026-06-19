"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { studentRegister } from "../../services/studentAuthService";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { trimPayload, validateStudentForm } from "../../utils/validation";

export default function StudentRegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    email: "",
    mobile: "",
    semester: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
    const validationErrors = validateStudentForm(next);
    if (next.confirmPassword !== next.password) {
      validationErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(validationErrors);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStudentForm(form);
    if (form.confirmPassword !== form.password) {
      validationErrors.confirmPassword = "Passwords do not match";
    }
    setErrors(validationErrors);
    setTouched(Object.fromEntries(Object.keys(form).map((key) => [key, true])));
    if (Object.keys(validationErrors).length > 0) {
      showToast("Please fix the highlighted registration fields", "error");
      return;
    }

    try {
      setLoading(true);
      const payload = trimPayload({
        name: form.name,
        rollNumber: form.rollNumber,
        email: form.email,
        mobile: form.mobile,
        semester: Number(form.semester),
        password: form.password,
      });

      const res = await studentRegister(payload);
      if (res.token && res.user) {
        login(res.user, res.token);
        showToast("Registration successful", "success");
        router.push("/student-dashboard");
      } else {
        showToast(res.message || "Registration failed", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };
  const visibleError = (field) => touched[field] && errors[field];
  const inputClass = (field) =>
    `w-full p-3 rounded-xl bg-white/[0.05] border text-white ${
      visibleError(field) ? "border-rose-500" : "border-white/10"
    }`;
  const currentErrors = validateStudentForm(form);
  if (form.confirmPassword !== form.password) currentErrors.confirmPassword = "Passwords do not match";
  const submitDisabled = loading || Object.keys(currentErrors).length > 0;

  return (
    <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/[0.03] border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
        <h1 className="text-3xl font-bold text-white text-center mb-6">Student Register</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="name" placeholder="Full name" value={form.name} onChange={handleChange} className={inputClass("name")} required />
          <FieldError message={visibleError("name")} />
          <input name="rollNumber" placeholder="Roll number" value={form.rollNumber} onChange={handleChange} className={inputClass("rollNumber")} required />
          <FieldError message={visibleError("rollNumber")} />
          <input name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} className={inputClass("email")} required />
          <FieldError message={visibleError("email")} />
          <input name="mobile" maxLength={10} placeholder="Mobile" value={form.mobile} onChange={handleChange} className={inputClass("mobile")} required />
          <FieldError message={visibleError("mobile")} />
          <input name="semester" type="number" min="1" max="12" placeholder="Semester" value={form.semester} onChange={handleChange} className={inputClass("semester")} required />
          <FieldError message={visibleError("semester")} />
          <input name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} className={inputClass("password")} required />
          <FieldError message={visibleError("password")} />
          <input name="confirmPassword" type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={handleChange} className={inputClass("confirmPassword")} required />
          <FieldError message={visibleError("confirmPassword")} />

          <button type="submit" disabled={submitDisabled} className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-bold disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? "Registering..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="text-rose-400 text-xs -mt-2">{message}</p>;
}
