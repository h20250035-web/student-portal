"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminLayout from "../../../components/AdminLayout";
import ProjectForm from "../../../components/ProjectForm";
import { getProjectDetails, updateProject } from "../../../services/projectService";
import { useToast } from "../../../context/ToastContext";
import { getUploadUrl } from "../../../utils/fileUrl";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { showToast } = useToast();
  const [project, setProject] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const id = params?.id;

  const loadProject = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await getProjectDetails(id);
      setProject(data.project || data.data || data);
      setSubmissions(data.submissions || []);
      setAssignments(data.assignments || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to load project", "error");
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadProject);
  }, [loadProject]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadProject();
    }, 15000);

    const handleFocus = () => {
      void loadProject();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadProject]);

  const handleSubmit = async (projectData) => {
    try {
      setSaving(true);
      await updateProject(id, projectData);
      showToast("Project updated", "success");
      router.push("/projects");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to update project", "error");
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Project Details</h1>
          <p className="text-sm text-slate-500">Review or update this project.</p>
        </div>

        {loading ? (
          <div className="h-96 rounded-3xl bg-slate-200 animate-pulse" />
        ) : project ? (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold uppercase text-slate-400">Assigned Students</p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">{assignments.length}</p>
              </div>
              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5 shadow-sm">
                <p className="text-xs font-bold uppercase text-violet-500">Pending Reviews</p>
                <p className="mt-2 text-3xl font-extrabold text-violet-700">
                  {submissions.filter((item) => item.status === "SUBMITTED").length}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm">
                <p className="text-xs font-bold uppercase text-emerald-500">Completed Students</p>
                <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                  {assignments.filter((item) => item.status === "COMPLETED").length}
                </p>
              </div>
            </div>

            {submissions.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-bold text-slate-900">Submission Activity</h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase text-slate-400">
                      <tr>
                        <th className="py-3 pr-4">Student</th>
                        <th className="py-3 pr-4">Milestone</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 pr-4">Submitted Work</th>
                        <th className="py-3 pr-4">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {submissions.map((submission) => (
                        <tr key={submission._id}>
                          <td className="py-3 pr-4 font-semibold text-slate-800">
                            {submission.student?.name || "-"}
                          </td>
                          <td className="py-3 pr-4 text-slate-600">
                            {submission.milestone?.title || "-"}
                          </td>
                          <td className="py-3 pr-4">
                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                              {submission.status?.replace(/_/g, " ")}
                            </span>
                          </td>
                          <td className="py-3 pr-4">
                            {submission.submissionFiles?.length ? (
                              <div className="flex max-w-[220px] flex-wrap gap-2">
                                {submission.submissionFiles.map((file) => (
                                  <a
                                    key={file.fileName}
                                    href={getUploadUrl(file.path)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="max-w-[180px] truncate rounded-lg bg-cyan-50 px-2.5 py-1 text-xs font-semibold text-cyan-700 hover:bg-cyan-100"
                                  >
                                    {file.originalName}
                                  </a>
                                ))}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-400">No files</span>
                            )}
                          </td>
                          <td className="py-3 pr-4 text-slate-500">
                            {new Date(submission.updatedAt || submission.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <ProjectForm
              initialData={project}
              onSubmit={handleSubmit}
              onCancel={() => router.push("/projects")}
              submitLabel={saving ? "Saving..." : "Save Changes"}
            />
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            Project not found.
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
