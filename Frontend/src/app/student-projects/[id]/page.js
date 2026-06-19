"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import StudentLayout from "../../../components/StudentLayout";
import { getStudentProjectDetails, submitMilestone } from "../../../services/projectService";
import { getUploadUrl } from "../../../utils/fileUrl";
import { useToast } from "../../../context/ToastContext";

export default function StudentProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [details, setDetails] = useState(null);
  const [filesByMilestone, setFilesByMilestone] = useState({});
  const [comments, setComments] = useState({});
  const [loading, setLoading] = useState(true);
  const id = params?.id;

  const loadDetails = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await getStudentProjectDetails(id);
      setDetails(data);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to load project", "error");
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadDetails);
  }, [loadDetails]);

  const submissionsByMilestone = useMemo(() => {
    const map = {};
    (details?.submissions || []).forEach((submission) => {
      const milestoneId = submission.milestone?._id || submission.milestone;
      map[milestoneId] = submission;
    });
    return map;
  }, [details]);

  const handleSubmit = async (milestoneId) => {
    const files = filesByMilestone[milestoneId];
    if (!files || files.length === 0) {
      showToast("Please choose at least one file", "error");
      return;
    }

    const formData = new FormData();
    formData.append("milestoneId", milestoneId);
    formData.append("studentComment", comments[milestoneId] || "");
    Array.from(files).forEach((file) => formData.append("files", file));

    try {
      await submitMilestone(id, formData);
      showToast("Milestone submitted", "success");
      setFilesByMilestone({ ...filesByMilestone, [milestoneId]: null });
      await loadDetails();
    } catch (error) {
      showToast(error.response?.data?.message || "Submission failed", "error");
    }
  };

  const project = details?.assignment?.project;

  return (
    <StudentLayout>
      <div className="space-y-6">
        <button
          type="button"
          onClick={() => router.push("/student-projects")}
          className="text-sm font-semibold text-cyan-300 hover:text-cyan-200"
        >
          Back to projects
        </button>

        {loading ? (
          <div className="h-96 rounded-3xl bg-white/5 animate-pulse" />
        ) : project ? (
          <>
            <div>
              <h1 className="text-2xl font-bold text-white">{project.title}</h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-400">{project.description}</p>
            </div>

            <div className="space-y-4">
              {(details.milestones || []).map((milestone) => {
                const submission = submissionsByMilestone[milestone._id];
                return (
                  <div key={milestone._id} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h2 className="font-bold text-white">{milestone.title}</h2>
                        <p className="text-sm text-slate-400">{milestone.description}</p>
                      </div>
                      <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300">
                        {submission?.status || milestone.status}
                      </span>
                    </div>

                    {submission?.submissionFiles?.length > 0 && (
                      <div className="mb-4 flex flex-wrap gap-2">
                        {submission.submissionFiles.map((file) => (
                          <a
                            key={file.fileName}
                            href={getUploadUrl(file.path)}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-cyan-300"
                          >
                            {file.originalName}
                          </a>
                        ))}
                      </div>
                    )}

                    <div className="grid gap-3 md:grid-cols-[1fr_auto]">
                      <div className="space-y-2">
                        <input
                          type="file"
                          multiple
                          onChange={(e) => setFilesByMilestone({ ...filesByMilestone, [milestone._id]: e.target.files })}
                          className="w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-slate-300"
                        />
                        <textarea
                          value={comments[milestone._id] || ""}
                          onChange={(e) => setComments({ ...comments, [milestone._id]: e.target.value })}
                          placeholder="Optional comment"
                          className="h-20 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white outline-none focus:border-cyan-400"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSubmit(milestone._id)}
                        className="self-end rounded-xl bg-cyan-600 px-5 py-3 text-sm font-bold text-white hover:bg-cyan-700"
                      >
                        Submit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
            Project not found.
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
