"use client";

import React, { useEffect, useState, useCallback } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { getAssignments, updateAssignmentStatus } from "../../../services/assignmentService";
import { getUploadUrl } from "../../../utils/fileUrl";
import { useToast } from "../../../context/ToastContext";

export default function AdminReviewsPage() {
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentMap, setCommentMap] = useState({});

  const loadAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const [submitted, resubmitted] = await Promise.all([
        getAssignments({ status: "SUBMITTED" }),
        getAssignments({ status: "RESUBMITTED" }),
      ]);
      setAssignments([
        ...(submitted.assignments || []),
        ...(resubmitted.assignments || []),
      ]);
    } catch {
      showToast("Failed to load submissions", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!mounted) return;
      await loadAssignments();
    };
    run();
    return () => {
      mounted = false;
    };
  }, [loadAssignments]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadAssignments();
    }, 15000);

    const handleFocus = () => {
      void loadAssignments();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadAssignments]);

  const handleAction = async (id, status) => {
    try {
      const reviewComment = commentMap[id];
      await updateAssignmentStatus(id, status === "REVISION_REQUIRED" ? { status, reviewComment } : { status });
      showToast("Assignment updated", "success");
      await loadAssignments();
    } catch (err) {
      showToast(err.response?.data?.message || "Update failed", "error");
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-white">Assignment Reviews</h1>
        {loading ? (
          <div className="space-y-3">
            <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
            <div className="h-10 bg-white/5 rounded-xl animate-pulse"></div>
          </div>
        ) : assignments.length === 0 ? (
          <p className="text-slate-400">No submissions awaiting review.</p>
        ) : (
          <div className="space-y-4">
            {assignments.map((a) => (
              <div key={a._id} className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-white">{a.task?.title}</h3>
                  <p className="text-sm text-slate-400">Student: {a.student?.name} • {a.student?.rollNumber}</p>
                  <div className="text-sm text-slate-300 mt-2">
                    <div>Submitted files: {a.submissionFiles?.length || 0}</div>
                    {a.submissionFiles && a.submissionFiles.length > 0 && (
                      <div className="mt-2 space-y-2">
                        {a.submissionFiles.map((f) => (
                          <a key={f.fileName} href={getUploadUrl(f.path)} target="_blank" rel="noreferrer" className="block text-cyan-300 text-sm">
                            {f.originalName}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="w-80 space-y-2">
                  <textarea
                    value={commentMap[a._id] || ""}
                    onChange={(e) => setCommentMap({ ...commentMap, [a._id]: e.target.value })}
                    placeholder="Optional review comment"
                    className="w-full h-20 p-2 rounded-lg bg-white/5 text-white"
                  />
                  <div className="flex gap-2 justify-end">
                    <button onClick={() => handleAction(a._id, "REVISION_REQUIRED")} className="px-4 py-2 rounded-lg bg-amber-500 text-white">Request Revision</button>
                    <button onClick={() => handleAction(a._id, "COMPLETED")} className="px-4 py-2 rounded-lg bg-emerald-500 text-white">Mark Complete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
