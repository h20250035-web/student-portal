"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AdminLayout from "../../components/AdminLayout";
import { getDashboardStats } from "../../services/dashboardService";
import { getStudents } from "../../services/studentService";
import { getTasks } from "../../services/taskService";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useToast } from "../../context/ToastContext";

export default function Dashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { isDark } = useTheme();
  const { showToast } = useToast();

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTasks: 0,
    totalAssignments: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });

  const [recentStudents, setRecentStudents] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  const loadData = useCallback(async () => {
    if (authLoading || !user) {
      return;
    }

    try {
      const [statsData, studentsData, tasksData] = await Promise.all([
        getDashboardStats(),
        getStudents({ limit: 5 }),
        getTasks({ limit: 5 }),
      ]);

      setStats(statsData);
      setRecentStudents(studentsData.students || []);
      setRecentTasks(tasksData.tasks || []);
    } catch {
      showToast("Error loading dashboard data", "error");
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadData);
  }, [loadData]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadData();
    }, 15000);

    const handleFocus = () => {
      void loadData();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadData]);

  const cards = [
    { title: "Enrolled Students", value: stats.totalStudents, color: "text-fuchsia-400", border: "border-fuchsia-500/20", icon: "🎓" },
    { title: "Total Tasks", value: stats.totalTasks, color: "text-violet-400", border: "border-violet-500/20", icon: "📋" },
    { title: "Total Assignments", value: stats.totalAssignments, color: "text-cyan-400", border: "border-cyan-500/20", icon: "🔗" },
    { title: "Completed Tasks", value: stats.completedTasks, color: "text-emerald-400", border: "border-emerald-500/20", icon: "✅" },
    { title: "Pending Assignments", value: stats.pendingTasks, color: "text-orange-400", border: "border-orange-500/20", icon: "⏳" },
  ];

  const quickActions = [
    { label: "Add Student", href: "/students/add", icon: "➕👤", desc: "Enroll new student" },
    { label: "Create Task", href: "/tasks/add", icon: "➕📋", desc: "Publish a new task" },
    { label: "Assign Task", href: "/assignments/add", icon: "➕🔗", desc: "Link task to student" },
    { label: "View Reports", href: "/reports", icon: "📈", desc: "Analyze metrics" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-10">
        {/* Welcome Banner */}
        <div className={`relative overflow-hidden border p-8 rounded-3xl backdrop-blur-2xl transition-colors duration-300 ${isDark ? "bg-white/[0.02] border-white/10" : "bg-white border-slate-200 shadow-md"}`}>
          <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h1 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                Welcome back, {user?.name || "Admin"} 👋
              </h1>
              <p className={`text-sm sm:text-base mt-2 ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                FleetFlow Transportation Management Systems Administration Portal.
              </p>
            </div>
            <div className={`text-xs font-semibold px-4 py-2 rounded-2xl w-fit self-start md:self-auto border ${isDark ? "bg-white/10 border-white/5 text-white" : "bg-slate-100 border-slate-200 text-slate-700"}`}>
              Role: Head Administrator
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
          {cards.map((card) => (
            <div key={card.title} className={`backdrop-blur-xl border rounded-3xl p-5 flex flex-col justify-between group transition ${isDark ? "bg-white/5 hover:bg-white/[0.08]" : "bg-white hover:bg-slate-50 shadow-sm"} ${card.border}`}>
              <div className="flex justify-between items-start">
                <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider">{card.title}</span>
                <span className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-sm">{card.icon}</span>
              </div>
              <h3 className={`text-3xl font-extrabold ${card.color} mt-4`}>
                {loading ? "..." : card.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h3 className={`text-lg font-bold mb-4 ${isDark ? "text-cyan-300" : "text-cyan-600"}`}>Quick Management Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {quickActions.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className={`backdrop-blur-xl p-6 rounded-3xl border transition flex flex-col items-center text-center group ${isDark ? "bg-white/5 border-white/10 hover:border-cyan-500/30 hover:bg-white/[0.08] text-white" : "bg-white border-slate-200 hover:border-cyan-500/50 hover:bg-slate-50 shadow-sm text-slate-800"}`}
              >
                <span className="text-3xl group-hover:scale-110 transition duration-200">{action.icon}</span>
                <h4 className={`font-bold text-sm mt-3 ${isDark ? "text-white" : "text-slate-900"}`}>{action.label}</h4>
                <p className="text-slate-400 text-xs mt-1">{action.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Items Lists */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Students */}
          <div className={`backdrop-blur-xl p-6 rounded-3xl border transition-colors duration-300 ${isDark ? "bg-white/5 border-white/10" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-base font-bold ${isDark ? "text-cyan-300" : "text-cyan-600"}`}>Recent Enrolled Students</h3>
              <Link href="/students/list" className="text-xs font-bold text-cyan-400 hover:underline">
                View All Directory
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
                <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
              </div>
            ) : recentStudents.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-4">No students enrolled yet.</p>
            ) : (
              <div className={`divide-y ${isDark ? "divide-white/5" : "divide-slate-200"}`}>
                {recentStudents.map((student) => (
                  <div key={student._id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                    <div>
                      <h4 className={`font-semibold text-sm ${isDark ? "text-white" : "text-slate-800"}`}>{student.name}</h4>
                      <p className="text-[10px] text-slate-400">Roll: {student.rollNumber} | Sem: {student.semester}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${isDark ? "bg-white/5 text-slate-300" : "bg-slate-100 text-slate-700"}`}>
                      {student.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Tasks */}
          <div className={`backdrop-blur-xl p-6 rounded-3xl border transition-colors duration-300 ${isDark ? "bg-white/5 border-white/10" : "bg-white border-slate-200 shadow-sm"}`}>
            <div className="flex justify-between items-center mb-6">
              <h3 className={`text-base font-bold ${isDark ? "text-cyan-300" : "text-cyan-600"}`}>Recent Task Directives</h3>
              <Link href="/tasks/list" className="text-xs font-bold text-cyan-400 hover:underline">
                View All Directory
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
                <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
              </div>
            ) : recentTasks.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-4">No tasks registered yet.</p>
            ) : (
              <div className={`divide-y ${isDark ? "divide-white/5" : "divide-slate-200"}`}>
                {recentTasks.map((task) => (
                  <div key={task._id} className="py-3 flex justify-between items-center first:pt-0 last:pb-0">
                    <div>
                      <h4 className={`font-semibold text-sm ${isDark ? "text-white" : "text-slate-800"}`}>{task.title}</h4>
                      <p className="text-[10px] text-slate-400">Category: {task.category}</p>
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${task.priority === "High"
                      ? "bg-rose-950 text-rose-400 border border-rose-800/20"
                      : task.priority === "Medium"
                        ? "bg-amber-950 text-amber-400 border border-amber-800/20"
                        : "bg-cyan-950 text-cyan-400 border border-cyan-800/20"
                      }`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
