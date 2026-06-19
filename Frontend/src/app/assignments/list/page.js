"use client";

import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { getAssignments, deleteAssignment } from "../../../services/assignmentService";
import { getStudents } from "../../../services/studentService";
import { useToast } from "../../../context/ToastContext";
import { getUploadUrl } from "../../../utils/fileUrl";

export default function AssignmentListPage() {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [studentFilter, setStudentFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({
    NOT_STARTED: 0,
    IN_PROGRESS: 0,
    SUBMITTED: 0,
    REVISION_REQUIRED: 0,
    RESUBMITTED: 0,
    COMPLETED: 0,
  });

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (status) params.status = status;
      if (studentFilter) params.student = studentFilter;
      if (search) params.search = search;

      const data = await getAssignments(params);
      setAssignments(data.assignments || []);
      setTotalPages(data.pages || 1);
      setTotal(data.total || 0);
      setSummary(data.summary || {});
    } catch {
      showToast("Failed to fetch assignments registry", "error");
    } finally {
      setLoading(false);
    }
  }, [page, status, studentFilter, search, showToast]);

  const fetchStudents = useCallback(async () => {
    try {
      const data = await getStudents({ limit: 200 });
      setStudents(data.students || []);
    } catch {
      // non-critical
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!mounted) return;
      await fetchStudents();
    };
    run();
    return () => { mounted = false; };
  }, [fetchStudents]);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!mounted) return;
      await fetchAssignments();
    };
    run();
    return () => { mounted = false; };
  }, [fetchAssignments]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchAssignments();
    }, 15000);

    const handleFocus = () => {
      void fetchAssignments();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [fetchAssignments]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAssignments();
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this assignment? The student will lose access to this task.");
    if (!confirmed) return;
    try {
      const res = await deleteAssignment(id);
      showToast(res.message || "Assignment removed successfully!", "success");
      fetchAssignments();
    } catch {
      showToast("Failed to remove assignment", "error");
    }
  };

  const statusBadge = (s) => {
    const norm = (s || "").toString();
    if (norm === "COMPLETED" || norm === "Completed") return "bg-emerald-100 text-emerald-800";
    if (norm === "SUBMITTED") return "bg-violet-100 text-violet-800";
    if (norm === "IN_PROGRESS" || norm === "In Progress" || norm === "RESUBMITTED") return "bg-cyan-100 text-cyan-800";
    if (norm === "REVISION_REQUIRED") return "bg-amber-100 text-amber-800";
    return "bg-slate-100 text-slate-600";
  };

  const submittedCount =
    (summary.SUBMITTED || 0) + (summary.RESUBMITTED || 0);
  const completedCount = summary.COMPLETED || 0;
  const pendingCount =
    (summary.NOT_STARTED || 0) +
    (summary.IN_PROGRESS || 0) +
    (summary.REVISION_REQUIRED || 0) +
    submittedCount;

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Assignment Registry</h1>
            <p className="text-slate-500 text-xs mt-1">
              View, filter, and manage all student task assignments in real time.
            </p>
          </div>
          <a
            href="/assignments/add"
            className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-semibold text-xs shadow-md text-center"
          >
            ➕ Issue New Assignment
          </a>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:max-w-md">
            <input
              type="text"
              placeholder="Search by student name or task title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 p-3 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 text-sm focus:border-cyan-500 outline-none transition bg-slate-50"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 transition rounded-xl text-white text-xs font-semibold"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            {/* Status filter */}
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Statuses</option>
              <option value="NOT_STARTED">Assigned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="SUBMITTED">Submitted</option>
              <option value="RESUBMITTED">Resubmitted</option>
              <option value="REVISION_REQUIRED">Revision Required</option>
              <option value="COMPLETED">Completed</option>
            </select>

            {/* Student filter */}
            <select
              value={studentFilter}
              onChange={(e) => { setStudentFilter(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Students</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({s.rollNumber})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Status Summary Badges */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total", value: total, color: "text-slate-800", bg: "bg-white border-slate-200" },
            {
              label: "Submitted",
              value: submittedCount,
              color: "text-violet-700",
              bg: "bg-violet-50 border-violet-200",
            },
            {
              label: "Completed",
              value: completedCount,
              color: "text-emerald-700",
              bg: "bg-emerald-50 border-emerald-200",
            },
            {
              label: "Pending / In Progress",
              value: pendingCount,
              color: "text-orange-700",
              bg: "bg-orange-50 border-orange-200",
            },
          ].map((b) => (
            <div key={b.label} className={`p-5 rounded-2xl border shadow-sm ${b.bg}`}>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{b.label}</p>
              <p className={`text-3xl font-extrabold mt-2 ${b.color}`}>{b.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 space-y-3 animate-pulse">
              <div className="h-10 bg-slate-100 rounded-xl"></div>
              <div className="h-10 bg-slate-100 rounded-xl"></div>
              <div className="h-10 bg-slate-100 rounded-xl"></div>
            </div>
          ) : assignments.length === 0 ? (
            <div className="p-12 text-center text-slate-400">
              <span className="text-4xl block mb-3">🔗</span>
              <p className="font-semibold">No assignments found.</p>
              <p className="text-xs mt-1">Try clearing your filters or issue a new assignment.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
                    <th className="p-4">Student</th>
                    <th className="p-4">Roll No.</th>
                    <th className="p-4">Task</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Submitted Work</th>
                    <th className="p-4">Issued On</th>
                    <th className="p-4 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assignments.map((a) => (
                    <tr key={a._id} className="hover:bg-slate-50/60 transition">
                      <td className="p-4 font-bold text-slate-800">{a.student?.name || "—"}</td>
                      <td className="p-4 text-slate-500 font-mono text-xs">{a.student?.rollNumber || "—"}</td>
                      <td className="p-4 font-semibold">{a.task?.title || "—"}</td>
                      <td className="p-4 text-slate-500">{a.task?.category || "—"}</td>
                      <td className="p-4">
                        {a.task?.priority && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              a.task.priority === "High"
                                ? "bg-rose-100 text-rose-800"
                                : a.task.priority === "Medium"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-cyan-100 text-cyan-800"
                            }`}
                          >
                            {a.task.priority}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${statusBadge(a.status)}`}>
                          {a.status?.replace ? a.status.replace(/_/g, " ") : a.status}
                        </span>
                      </td>
                      <td className="p-4">
                        {a.submissionFiles?.length ? (
                          <div className="space-y-1">
                            {a.submissionFiles.slice(-3).map((file) => (
                              <a
                                key={file.fileName}
                                href={getUploadUrl(file.path)}
                                target="_blank"
                                rel="noreferrer"
                                className="block max-w-[180px] truncate text-xs font-semibold text-cyan-700 hover:underline"
                              >
                                {file.originalName}
                              </a>
                            ))}
                            {a.studentComment && (
                              <p className="max-w-[180px] truncate text-[11px] text-slate-500">
                                Note: {a.studentComment}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">No files</span>
                        )}
                      </td>
                      <td className="p-4 text-slate-400 text-xs">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex flex-wrap justify-center gap-2">
                          {(a.status === "SUBMITTED" || a.status === "RESUBMITTED") && (
                            <a
                              href="/admin/reviews"
                              className="px-3.5 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-700 rounded-lg text-xs font-bold transition"
                            >
                              Review
                            </a>
                          )}
                          <button
                            onClick={() => handleDelete(a._id)}
                            className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold transition"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 bg-slate-50/50">
            <span>Page {page} of {totalPages} · {total} assignments total</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg disabled:opacity-40 font-bold transition"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg disabled:opacity-40 font-bold transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
