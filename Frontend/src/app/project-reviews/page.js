"use client";

import React, { useCallback, useEffect, useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { getProjectReviews, reviewMilestone } from "../../services/projectService";
import { getUploadUrl } from "../../utils/fileUrl";
import { useToast } from "../../context/ToastContext";

export default function ProjectReviewsPage() {
  const { showToast } = useToast();
  const [submissions, setSubmissions] = useState([]);
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProjectReviews();
      setSubmissions(data.submissions || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to load project reviews", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadReviews);
  }, [loadReviews]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadReviews();
    }, 15000);

    const handleFocus = () => {
      void loadReviews();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadReviews]);

  const handleReview = async (id, status) => {
    try {
      await reviewMilestone(id, {
        status,
        reviewComment: comments[id] || "",
      });
      showToast("Review saved", "success");
      await loadReviews();
    } catch (error) {
      showToast(error.response?.data?.message || "Review failed", "error");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Reviews</h1>
          <p className="text-sm text-slate-500">Review submitted milestone deliverables.</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2].map((item) => (
              <div key={item} className="h-36 rounded-2xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : submissions.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No project submissions awaiting review.
          </div>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div key={submission._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
                  <div className="space-y-2">
                    <h2 className="font-bold text-slate-900">{submission.project?.title}</h2>
                    <p className="text-sm text-slate-500">
                      {submission.milestone?.title} by {submission.student?.name} ({submission.student?.rollNumber})
                    </p>
                    {submission.studentComment && (
                      <p className="text-sm text-slate-700">{submission.studentComment}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                      {(submission.submissionFiles || []).map((file) => (
                        <a
                          key={file.fileName}
                          href={getUploadUrl(file.path)}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-cyan-700 hover:bg-slate-200"
                        >
                          {file.originalName}
                        </a>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <textarea
                      value={comments[submission._id] || ""}
                      onChange={(e) => setComments({ ...comments, [submission._id]: e.target.value })}
                      placeholder="Review comment"
                      className="h-24 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-cyan-500"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleReview(submission._id, "REVISION_REQUIRED")}
                        className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-amber-600"
                      >
                        Request Revision
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReview(submission._id, "APPROVED")}
                        className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Approve
                      </button>
                    </div>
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
