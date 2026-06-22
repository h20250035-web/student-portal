"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import AdminLayout from "../../components/AdminLayout";
import StudentLayout from "../../components/StudentLayout";

function ProfileContent() {
  const { user } = useAuth();
  const { isDark } = useTheme();
  const isAdmin = user?.role === "admin";

  const infoFields = isAdmin
    ? [
        { label: "Name", value: user.name, icon: "👤" },
        { label: "Email", value: user.email, icon: "✉️" },
        { label: "Mobile", value: user.mobile, icon: "📞" },
        { label: "College", value: user.collegeName, icon: "🏫" },
        { label: "Department", value: user.department, icon: "🏢" },
        { label: "System Role", value: "Administrator", icon: "🔑" },
      ]
    : [
        { label: "Name", value: user.name, icon: "👤" },
        { label: "Email", value: user.email, icon: "✉️" },
        { label: "Mobile", value: user.mobile, icon: "📞" },
        { label: "Roll Number", value: user.rollNumber, icon: "🆔" },
        { label: "Semester", value: `Semester ${user.semester}`, icon: "🎓" },
        { label: "System Role", value: "Student Participant", icon: "🔑" },
      ];

  return (
    <div className="max-w-3xl mx-auto">
      <div className={`p-8 rounded-3xl border shadow-xl transition-colors duration-300 ${!isDark ? "bg-white border-slate-200 text-slate-800" : "bg-white/[0.02] border-white/10 text-white backdrop-blur-md"}`}>
        {/* Header section with avatar */}
        <div className="flex flex-col sm:flex-row items-center gap-6 mb-8 pb-8 border-b border-slate-200/50 dark:border-white/10">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-400 to-violet-600 flex items-center justify-center text-white text-4xl font-bold shadow-lg">
            {user.name?.charAt(0)}
          </div>
          <div className="text-center sm:text-left">
            <h2 className="text-3xl font-extrabold">{user.name}</h2>
            <p className="text-slate-400 text-sm mt-1">{user.email}</p>
            <span className={`inline-block mt-3 px-3 py-1 text-xs font-bold rounded-full ${
              isAdmin
                ? "bg-cyan-100 text-cyan-800"
                : "bg-violet-950/80 text-violet-400 border border-violet-800/30"
            }`}>
              {isAdmin ? "Admin Account" : `Roll No: ${user.rollNumber}`}
            </span>
          </div>
        </div>

        {/* Dynamic User Details Grid */}
        <div className="grid sm:grid-cols-2 gap-6">
          {infoFields.map((field) => (
            <div
              key={field.label}
              className={`p-4 rounded-2xl flex items-center gap-4 transition-colors duration-300 ${!isDark ? "bg-slate-50 border border-slate-100" : "bg-white/[0.03] border border-white/5"}`}
            >
              <div className="text-2xl">{field.icon}</div>
              <div>
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  {field.label}
                </span>
                <span className="text-sm font-semibold">{field.value || "N/A"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return user.role === "admin" ? (
    <AdminLayout>
      <ProfileContent />
    </AdminLayout>
  ) : (
    <StudentLayout>
      <ProfileContent />
    </StudentLayout>
  );
}
