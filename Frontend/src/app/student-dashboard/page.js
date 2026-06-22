"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentLayout from "../../components/StudentLayout";
import { getStudentDashboard } from "../../services/studentDashboardService";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";
import Link from "next/link";

export default function StudentDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/student-login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!authLoading && !user) {
      return; // Don't load data if not authenticated
    }

    const loadDashboard = async () => {
      try {
        const response = await getStudentDashboard();
        setDashboard(response.dashboard);
      } catch {
        showToast("Failed to load dashboard data", "error");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, [authLoading, user, showToast]);

  const assignedCount = dashboard?.assignedTasks ?? 0;
  const completedCount = dashboard?.completedTasks ?? 0;
  const pendingCount = dashboard?.pendingTasks ?? 0;
  const revisionCount = dashboard?.revisionRequiredTasks ?? 0;

  // Calculate progress percentage
  const progressPercent = assignedCount > 0 
    ? Math.round((completedCount / assignedCount) * 100) 
    : 0;

  const stats = [
    { label: "Assigned Tasks", value: assignedCount, color: "text-cyan-400", border: "border-cyan-500/20" },
    { label: "Pending Tasks", value: pendingCount, color: "text-fuchsia-400", border: "border-fuchsia-500/20" },
    { label: "Revision Required", value: revisionCount, color: "text-amber-400", border: "border-amber-500/20" },
    { label: "Completed Tasks", value: completedCount, color: "text-emerald-400", border: "border-emerald-500/20" },
  ];

  return (
    <StudentLayout>
      <div className="space-y-10">
        {/* Welcome Section */}
        <div className={`relative overflow-hidden border p-8 rounded-3xl backdrop-blur-2xl transition-colors duration-300 ${isDark ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200 shadow-md"}`}>
          <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-6">
            <div>
              <h1 className="text-4xl font-extrabold text-white tracking-tight">
                Welcome back, {user?.name || "Student"} 👋
              </h1>
              <p className="text-slate-400 text-sm mt-2">
                Keep track of your assigned tasks and update status records instantly.
              </p>
            </div>
            <Link
              href="/my-tasks"
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-violet-600 rounded-xl text-white font-bold text-sm shadow-lg shadow-cyan-500/10 hover:opacity-90 transition w-fit"
            >
              📋 Open Task Registry
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-4 gap-6">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`backdrop-blur-xl bg-white/5 border rounded-3xl p-6 flex justify-between items-center ${stat.border}`}
            >
              <div>
                <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{stat.label}</h3>
                <p className={`text-4xl font-extrabold mt-3 ${stat.color}`}>
                  {loading ? "..." : stat.value}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Progress Tracker Card */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-cyan-300">My Task Progress</h3>
            <span className="text-cyan-400 font-extrabold text-lg">{progressPercent}%</span>
          </div>
          
          <div className="w-full bg-white/5 border border-white/10 rounded-full h-4 overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-violet-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <p className="text-slate-400 text-xs mt-3">
            {completedCount} of {assignedCount} assignments completed. Maintain progress for semester clearance.
          </p>
        </div>

        {/* Recent Task Activity feed */}
        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6">
          <h3 className="text-lg font-bold text-cyan-300 mb-6">Recent Assignment Logs</h3>
          
          {loading ? (
            <div className="space-y-3">
              <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
              <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
            </div>
          ) : !dashboard?.recentAssignments || dashboard.recentAssignments.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-4">No assignments logged yet.</p>
          ) : (
            <div className={`divide-y ${isDark ? "divide-white/5" : "divide-slate-200"}`}>
              {dashboard.recentAssignments.slice(0, 5).map((assignment) => (
                <div key={assignment._id} className="py-4 flex justify-between items-center first:pt-0 last:pb-0">
                  <div>
                    <h4 className={`font-semibold text-sm ${isDark ? "text-white" : "text-slate-800"}`}>{assignment.task?.title}</h4>
                    <p className="text-xs text-slate-400">Category: {assignment.task?.category} | Priority: {assignment.task?.priority}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    assignment.status === "COMPLETED"
                      ? "bg-emerald-950 text-emerald-400 border border-emerald-800/20"
                      : assignment.status === "IN_PROGRESS" || assignment.status === "RESUBMITTED"
                      ? "bg-cyan-950 text-cyan-400 border border-cyan-800/20"
                      : assignment.status === "REVISION_REQUIRED"
                      ? "bg-amber-950 text-amber-400 border border-amber-800/20"
                      : "bg-slate-800 text-slate-400 border border-slate-700/20"
                  }`}>
                    {assignment.status.replace(/_/g, " ")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}