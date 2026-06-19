"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import StudentLayout from "../../../components/StudentLayout";
import { getAssignmentDetails } from "../../../services/studentDashboardService";
import { useToast } from "../../../context/ToastContext";
import { getUploadUrl } from "../../../utils/fileUrl";
import { updateAssignmentStatus } from "../../../services/assignmentService";

export default function TaskDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    const loadAssignment = async () => {
      try {
        const response = await getAssignmentDetails(params.id);
        setAssignment(response.assignment);
      } catch {
        showToast("Unable to load assignment details", "error");
      } finally {
        setLoading(false);
      }
    };

    loadAssignment();
  }, [params.id, showToast]);

  const handleSubmit = () => {
    router.push(`/submit-task/${params.id}`);
  };

  const handleStartTask = async () => {
    try {
      setStarting(true);
      await updateAssignmentStatus(params.id, "IN_PROGRESS");
      showToast("Task started", "success");
      router.push(`/submit-task/${params.id}`);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to start task", "error");
    } finally {
      setStarting(false);
    }
  };

  const handleCompleteTask = async () => {
    try {
      setCompleting(true);
      const response = await updateAssignmentStatus(params.id, "COMPLETED");
      showToast(response.message || "Task completed", "success");
      setAssignment(response.assignment);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to complete task", "error");
    } finally {
      setCompleting(false);
    }
  };

  return (
    <StudentLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {loading ? (
          <div className="min-h-[60vh] flex items-center justify-center text-white">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !assignment ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
            <p>Assignment details not available.</p>
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 space-y-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">{assignment.task?.title}</h1>
                <p className="text-slate-400 mt-2">{assignment.task?.category} • Priority {assignment.task?.priority}</p>
              </div>
              <div className="space-y-2 text-right">
                <span className="block text-xs uppercase tracking-widest text-slate-500">Status</span>
                <span className="inline-flex items-center gap-2 px-3 py-2 rounded-full bg-slate-900/80 text-slate-100 text-xs font-semibold">
                  {assignment.status.replace(/_/g, " ")}
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-3xl bg-slate-950/50 border border-white/10 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Assignment Brief</h2>
                <p className="text-slate-300 leading-7">{assignment.task?.description}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/50 border border-white/10 p-6 space-y-4">
                <div>
                  <h3 className="text-sm uppercase tracking-widest text-slate-500">Due Date</h3>
                  <p className="mt-2 text-white font-semibold">{assignment.task?.dueDate ? new Date(assignment.task.dueDate).toLocaleDateString() : "N/A"}</p>
                </div>
                <div>
                  <h3 className="text-sm uppercase tracking-widest text-slate-500">Assigned By</h3>
                  <p className="mt-2 text-white font-semibold">
                    {assignment.task?.createdBy && typeof assignment.task.createdBy === "string"
                      ? assignment.task.createdBy
                      : "Administrator"}
                  </p>
                </div>
                <div>
                  <h3 className="text-sm uppercase tracking-widest text-slate-500">Student Notes</h3>
                  <p className="mt-2 text-slate-300">{assignment.studentComment || "No notes provided."}</p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-950/50 border border-white/10 p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Submission History</h2>
              {assignment.submissionFiles?.length ? (
                <div className="space-y-3">
                  {assignment.submissionFiles.map((file) => (
                    <a
                      key={file.fileName}
                      href={getUploadUrl(file.path)}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/80 p-4 hover:border-cyan-500/30 transition"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{file.originalName}</p>
                        <p className="text-xs text-slate-500">Uploaded: {new Date(file.uploadedAt).toLocaleString()}</p>
                      </div>
                      <span className="text-cyan-300 text-xs font-bold">Download</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400">No submission files uploaded yet.</p>
              )}
            </div>

            {assignment.reviewComments?.length > 0 && (
              <div className="rounded-3xl bg-slate-950/50 border border-white/10 p-6">
                <h2 className="text-lg font-semibold text-white mb-4">Review Comments</h2>
                <div className="space-y-4">
                  {assignment.reviewComments.map((comment, idx) => (
                    <div key={`${comment._id || idx}`} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                      <p className="text-slate-300">{comment.message}</p>
                      <p className="text-xs text-slate-500 mt-2">Reviewed on {new Date(comment.createdAt).toLocaleString()}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {assignment.status === "NOT_STARTED" ? (
                <button
                  onClick={handleStartTask}
                  disabled={starting}
                  className="px-6 py-3 rounded-2xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition disabled:opacity-60"
                >
                  {starting ? "Starting..." : "Start Task"}
                </button>
              ) : (assignment.status === "IN_PROGRESS" || assignment.status === "REVISION_REQUIRED" || assignment.status === "RESUBMITTED") && (
                <>
                  <button
                    onClick={handleSubmit}
                    className="px-6 py-3 rounded-2xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition"
                  >
                    Continue to Submission
                  </button>
                  {assignment.status === "IN_PROGRESS" && (
                    <button
                      onClick={handleCompleteTask}
                      disabled={completing}
                      className="px-6 py-3 rounded-2xl bg-emerald-500 text-white font-semibold hover:bg-emerald-600 transition disabled:opacity-60"
                    >
                      {completing ? "Completing..." : "Complete Task"}
                    </button>
                  )}
                </>
              )}
              <button
                onClick={() => router.push("/my-tasks")}
                className="px-6 py-3 rounded-2xl border border-white/10 text-white hover:border-cyan-400 transition"
              >
                Back to My Tasks
              </button>
            </div>
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
