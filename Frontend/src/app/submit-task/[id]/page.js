"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import StudentLayout from "../../../components/StudentLayout";
import { getAssignmentDetails } from "../../../services/studentDashboardService";
import { submitAssignment, resubmitAssignment } from "../../../services/assignmentService";
import { waitForAuthToken } from "../../../utils/authUtils";
import { useToast } from "../../../context/ToastContext";

export default function SubmitTaskPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [assignment, setAssignment] = useState(null);
  const [files, setFiles] = useState([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadAssignment = async () => {
      try {
        const response = await getAssignmentDetails(params.id);
        setAssignment(response.assignment);
      } catch (error) {
        showToast("Unable to load assignment details", "error");
      } finally {
        setLoading(false);
      }
    };

    loadAssignment();
  }, [params.id, showToast]);

  const handleFileChange = (event) => {
    setFiles(Array.from(event.target.files));
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (files.length === 0) {
      showToast("Please choose at least one file to upload.", "error");
      return;
    }

    // Client-side validation: allowed mime types and max size per file
    const maxBytes = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ["application/pdf", "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];

    for (const f of files) {
      if (f.size > maxBytes) {
        showToast(`File ${f.name} exceeds 10MB limit.`, "error");
        return;
      }
      if (!allowedTypes.includes(f.type)) {
        showToast(`File ${f.name} is not an allowed type.`, "error");
        return;
      }
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    if (comment) {
      formData.append("studentComment", comment);
    }

    setSubmitting(true);

    try {
      try {
        await waitForAuthToken(3000, 100);
      } catch {}
      const action = assignment?.status === "REVISION_REQUIRED" ? resubmitAssignment : submitAssignment;
      await action(params.id, formData);
      showToast("Submission uploaded successfully.", "success");
      router.push("/my-tasks");
    } catch {
      showToast("Upload failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <StudentLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {loading ? (
          <div className="min-h-[50vh] flex items-center justify-center text-white">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : !assignment ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center text-slate-300">
            <p>Assignment not found.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="rounded-3xl border border-white/10 bg-white/5 p-8 space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-white">Submit Task</h1>
              <p className="text-slate-400 mt-2">{assignment.task?.title}</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-slate-950/60 border border-white/10 p-5">
                <h2 className="text-sm uppercase tracking-widest text-slate-500">Task</h2>
                <p className="mt-3 text-white font-semibold">{assignment.task?.title}</p>
                <p className="mt-2 text-slate-300 text-sm">{assignment.task?.category} • Priority {assignment.task?.priority}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/60 border border-white/10 p-5">
                <h2 className="text-sm uppercase tracking-widest text-slate-500">Current Status</h2>
                <p className="mt-3 inline-flex items-center rounded-full bg-cyan-950/80 px-3 py-2 text-xs font-semibold text-cyan-300">
                  {assignment.status.replace(/_/g, " ")}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-950/60 border border-white/10 p-5">
              <label className="block text-sm text-slate-300 mb-3">Select Submission File(s)</label>
              <input
                type="file"
                multiple
                accept=".pdf,.xls,.xlsx"
                onChange={handleFileChange}
                className="w-full text-sm text-slate-200 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500 file:text-white"
              />
              {files.length > 0 && (
                <div className="mt-3">
                  <h3 className="text-sm text-slate-300 mb-2">Selected files</h3>
                  <ul className="space-y-1 text-slate-200 text-sm">
                    {files.map((f, idx) => (
                      <li key={idx} className="flex items-center justify-between bg-white/3 p-2 rounded-md">
                        <span>{f.name} <span className="text-xs text-slate-400">({Math.round(f.size/1024)} KB)</span></span>
                        <button type="button" onClick={() => removeFile(idx)} className="text-rose-400 text-xs">Remove</button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-3 text-xs text-slate-500">Only PDF, XLS or XLSX files are allowed. Maximum size 10MB per file.</p>
            </div>

            <div className="rounded-3xl bg-slate-950/60 border border-white/10 p-5">
              <label className="block text-sm text-slate-300 mb-3">Notes for reviewer</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                placeholder="Add optional submission notes or explanation"
                className="w-full rounded-3xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-500 outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 justify-end">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-5 py-3 rounded-2xl border border-white/10 text-white hover:border-cyan-400 transition"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-2xl bg-cyan-500 text-white font-semibold hover:bg-cyan-600 transition disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? "Uploading..." : assignment.status === "REVISION_REQUIRED" ? "Resubmit Assignment" : "Submit Assignment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </StudentLayout>
  );
}
