"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import StudentLayout from "../../components/StudentLayout";
import { useAuth } from "../../context/AuthContext";
import { getStudentAssignments } from "../../services/studentDashboardService";
import { useToast } from "../../context/ToastContext";
import { updateAssignmentStatus } from "../../services/assignmentService";
import { getStatusLabel, getStatusClasses } from "../../utils/statusUtils";

function MyTasksContent() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/student-login");
    }
  }, [authLoading, user, router]);

  const loadTasks = useCallback(async () => {
    try {
      if (!authLoading && user) {
        const response = await getStudentAssignments(user.id);
        setAssignments(response.assignments || []);
      }
    } catch {
      showToast("Failed to retrieve assigned tasks", "error");
    } finally {
      setLoading(false);
    }
  }, [authLoading, user, showToast]);

  const [startingId, setStartingId] = useState(null);
  const [completingId, setCompletingId] = useState(null);

  const startTask = async (assignmentId) => {
    try {
      setStartingId(assignmentId);
      await updateAssignmentStatus(assignmentId, "IN_PROGRESS");
      showToast("Task started", "success");
      // refresh list
      loadTasks();
      router.push(`/submit-task/${assignmentId}`);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to start task", "error");
    } finally {
      setStartingId(null);
    }
  };

  const completeTask = async (assignmentId) => {
    try {
      setCompletingId(assignmentId);
      const response = await updateAssignmentStatus(assignmentId, "COMPLETED");
      showToast(response.message || "Task completed", "success");
      await loadTasks();
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to complete task", "error");
    } finally {
      setCompletingId(null);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
  }, [loadTasks]);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-3xl p-6 shadow-2xl">
        <h2 className="text-2xl font-bold text-cyan-300 mb-6">Task Registry</h2>

        {loading ? (
          <div className="space-y-4">
            <div className="h-12 bg-white/5 rounded-xl animate-pulse"></div>
            <div className="h-12 bg-white/5 rounded-xl animate-pulse"></div>
            <div className="h-12 bg-white/5 rounded-xl animate-pulse"></div>
          </div>
        ) : assignments.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <span className="text-4xl block mb-2">🏝️</span>
            No tasks assigned to you. Enjoy your day!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-cyan-300 font-semibold text-sm">
                  <th className="p-4">Task Title</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Due Date</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((assignment) => (
                  <tr
                    key={assignment._id}
                    className="border-b border-white/5 hover:bg-white/[0.02] text-sm transition"
                  >
                    <td className="p-4 font-bold text-white">
                      {assignment.task?.title}
                    </td>
                    <td className="p-4 text-slate-300">
                      {assignment.task?.category}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        assignment.task?.priority === "High"
                          ? "bg-rose-950/55 text-rose-400 border border-rose-800/20"
                          : assignment.task?.priority === "Medium"
                          ? "bg-amber-950/55 text-amber-400 border border-amber-800/20"
                          : "bg-cyan-950/55 text-cyan-400 border border-cyan-800/20"
                      }`}>
                        {assignment.task?.priority}
                      </span>
                    </td>
                    <td className="p-4 text-slate-300">
                      {assignment.task?.dueDate 
                        ? new Date(assignment.task.dueDate).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusClasses(assignment.status)}`}>
                        {getStatusLabel(assignment.status)}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        <button
                          onClick={() => router.push(`/task-details/${assignment._id}`)}
                          className="px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white font-semibold transition duration-200"
                        >
                          Details
                        </button>
                        {(assignment.status === "IN_PROGRESS" || assignment.status === "REVISION_REQUIRED") && (
                          <button
                            onClick={() => router.push(`/submit-task/${assignment._id}`)}
                            className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 font-bold text-xs text-white shadow-md hover:shadow-cyan-500/25 transition duration-200"
                          >
                            Submit
                          </button>
                        )}
                        {assignment.status === "IN_PROGRESS" && (
                          <button
                            onClick={() => completeTask(assignment._id)}
                            disabled={completingId === assignment._id}
                            className="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 font-bold text-xs text-white shadow-md hover:shadow-emerald-500/25 transition duration-200 disabled:opacity-60"
                          >
                            {completingId === assignment._id ? "Completing..." : "Complete"}
                          </button>
                        )}
                        {assignment.status === "NOT_STARTED" && (
                          <button
                            onClick={() => startTask(assignment._id)}
                            disabled={startingId === assignment._id}
                            className="px-4 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 font-bold text-xs text-white shadow-md hover:shadow-cyan-500/25 transition duration-200 disabled:opacity-60"
                          >
                            {startingId === assignment._id ? "Starting..." : "Start Task"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MyTasksPage() {
  return (
    <StudentLayout>
      <MyTasksContent />
    </StudentLayout>
  );
}
