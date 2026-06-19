"use client";

import React, { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { getDashboardStats } from "../../services/dashboardService";
import { useToast } from "../../context/ToastContext";

export default function ReportsPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTasks: 0,
    totalAssignments: 0,
    completedTasks: 0,
    pendingTasks: 0,
  });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch {
      showToast("Failed to fetch reports statistics", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void Promise.resolve().then(fetchStats);
  }, [fetchStats]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchStats();
    }, 15000);

    const handleFocus = () => {
      void fetchStats();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchStats]);

  const completionRate = stats.totalAssignments > 0 
    ? Math.round((stats.completedTasks / stats.totalAssignments) * 100) 
    : 0;

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">System Reports</h1>
            <p className="text-slate-500 mt-1">Real-time status tracking and productivity metrics.</p>
          </div>
          <button
            onClick={() => showToast("Exporting CSV report...", "info")}
            className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-semibold text-sm shadow-md"
          >
            📥 Export Report Data
          </button>
        </div>

        {/* Detailed Analytics Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 gap-8 animate-pulse">
            <div className="h-64 bg-white rounded-3xl border border-slate-200"></div>
            <div className="h-64 bg-white rounded-3xl border border-slate-200"></div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-8">
            {/* Task Completion Efficiency Card */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Completion Efficiency</h3>
                <p className="text-slate-500 text-xs">Percentage of task assignments marked Completed.</p>
              </div>
              <div className="my-8 flex items-center justify-center relative">
                {/* Progress Circle Visual */}
                <div className="relative w-36 h-36 flex items-center justify-center rounded-full bg-slate-100 border border-slate-200 shadow-inner">
                  <span className="text-3xl font-extrabold text-violet-600">{completionRate}%</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Tasks Completed</span>
                  <span className="font-semibold text-slate-800">{stats.completedTasks}</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 to-violet-600 h-2 rounded-full" 
                    style={{ width: `${completionRate}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Task Status Overview Card */}
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Assignment Status Distribution</h3>
                <p className="text-slate-500 text-xs">Breakdown of assigned transportation tasks.</p>
              </div>
              
              <div className="my-6 space-y-4">
                {/* Completed Row */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Completed Tasks</span>
                    <span>{stats.completedTasks} ({completionRate}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3">
                    <div 
                      className="bg-emerald-500 h-3 rounded-full" 
                      style={{ width: `${completionRate}%` }}
                    ></div>
                  </div>
                </div>

                {/* Pending Row */}
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 mb-1">
                    <span>Pending / In Progress</span>
                    <span>{stats.pendingTasks} ({100 - completionRate}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-3">
                    <div 
                      className="bg-orange-400 h-3 rounded-full" 
                      style={{ width: `${100 - completionRate}%` }}
                    ></div>
                  </div>
                </div>

                {/* Total Assignments indicator */}
                <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase">Total Assignments Issued</span>
                  <span className="text-lg font-extrabold text-slate-800">{stats.totalAssignments}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Productivity Insights */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Productivity Highlights</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <span className="text-2xl">🎓</span>
              <h4 className="font-semibold text-slate-700 mt-2">Active Students</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalStudents}</p>
              <p className="text-slate-500 text-xs mt-1">Enrolled in system modules.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <span className="text-2xl">📋</span>
              <h4 className="font-semibold text-slate-700 mt-2">Created Tasks</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalTasks}</p>
              <p className="text-slate-500 text-xs mt-1">Created inside database catalog.</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <span className="text-2xl">⚡</span>
              <h4 className="font-semibold text-slate-700 mt-2">System Workload</h4>
              <p className="text-2xl font-bold text-slate-800 mt-1">{stats.totalAssignments}</p>
              <p className="text-slate-500 text-xs mt-1">Total active assignments issued.</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
