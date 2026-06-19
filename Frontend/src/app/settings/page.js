"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import AdminLayout from "../../components/AdminLayout";
import StudentLayout from "../../components/StudentLayout";
import { updateProfile, changePassword } from "../../services/authService";
import { studentUpdateProfile, studentChangePassword } from "../../services/studentAuthService";

function SettingsContent() {
  const { user, setUser } = useAuth();
  const { showToast } = useToast();

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    mobile: "",
    collegeName: "",
    department: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    const t = setTimeout(() => {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        mobile: user.mobile || "",
        collegeName: user.collegeName || "",
        department: user.department || "",
      });
    }, 0);
    return () => clearTimeout(t);
  }, [user]);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    showToast("Updating profile...", "loading");

    try {
      let response;
      if (user.role === "admin") {
        response = await updateProfile(profileData);
      } else {
        response = await studentUpdateProfile({
          email: profileData.email,
          mobile: profileData.mobile,
        });
      }

      showToast(response.message || "Profile updated successfully!", "success");
      
      // Update context state
      const updatedUser = { ...user, ...response.student, ...response.user };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update profile", "error");
    } finally {
      showToast("", "dismiss", 0); // clear loading toast
      setProfileLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    setPasswordLoading(true);
    showToast("Updating password...", "loading");

    try {
      let response;
      if (user.role === "admin") {
        response = await changePassword({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        });
      } else {
        response = await studentChangePassword({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        });
      }

      showToast(response.message || "Password updated successfully!", "success");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update password", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const isAdmin = user.role === "admin";

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Profile Settings Card */}
      <div className={`p-8 rounded-3xl border shadow-xl ${
        isAdmin 
          ? "bg-white border-slate-200 text-slate-800" 
          : "bg-white/[0.02] border-white/10 text-white backdrop-blur-md"
      }`}>
        <h3 className="text-2xl font-bold mb-6">Profile Settings</h3>
        <form onSubmit={handleProfileSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                value={profileData.name}
                onChange={handleProfileChange}
                disabled={!isAdmin}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400 disabled:opacity-50"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                value={profileData.email}
                onChange={handleProfileChange}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Mobile Number
              </label>
              <input
                type="text"
                name="mobile"
                value={profileData.mobile}
                onChange={handleProfileChange}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400"
                }`}
                required
              />
            </div>

            {isAdmin && (
              <>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    College Name
                  </label>
                  <input
                    type="text"
                    name="collegeName"
                    value={profileData.collegeName}
                    onChange={handleProfileChange}
                    className="w-full p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500 outline-none transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Department
                  </label>
                  <input
                    type="text"
                    name="department"
                    value={profileData.department}
                    onChange={handleProfileChange}
                    className="w-full p-3 rounded-xl border bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500 outline-none transition"
                    required
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={profileLoading}
            className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md ${
              isAdmin
                ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90"
                : "bg-gradient-to-r from-cyan-500 to-violet-600 hover:opacity-95 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
            }`}
          >
            {profileLoading ? "Saving Changes..." : "Save Changes"}
          </button>
        </form>
      </div>

      {/* Change Password Card */}
      <div className={`p-8 rounded-3xl border shadow-xl ${
        isAdmin 
          ? "bg-white border-slate-200 text-slate-800" 
          : "bg-white/[0.02] border-white/10 text-white backdrop-blur-md"
      }`}>
        <h3 className="text-2xl font-bold mb-6">Security & Password</h3>
        <form onSubmit={handlePasswordSubmit} className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Current Password
              </label>
              <input
                type="password"
                name="currentPassword"
                placeholder="••••••••"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                placeholder="••••••••"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400"
                }`}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="••••••••"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                className={`w-full p-3 rounded-xl border outline-none transition ${
                  isAdmin
                    ? "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-500"
                    : "bg-white/[0.05] border-white/10 text-white focus:border-cyan-400"
                }`}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className={`px-8 py-3 rounded-xl font-bold text-white transition-all shadow-md ${
              isAdmin
                ? "bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90"
                : "bg-gradient-to-r from-cyan-500 to-violet-600 hover:opacity-95 shadow-[0_0_20px_rgba(34,211,238,0.15)]"
            }`}
          >
            {passwordLoading ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) return null;

  return user.role === "admin" ? (
    <AdminLayout>
      <SettingsContent />
    </AdminLayout>
  ) : (
    <StudentLayout>
      <SettingsContent />
    </StudentLayout>
  );
}
