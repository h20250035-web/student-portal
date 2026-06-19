"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "../../components/AdminLayout";
import ProjectCard from "../../components/ProjectCard";
import { deleteProject, getProjects } from "../../services/projectService";
import { useToast } from "../../context/ToastContext";

export default function ProjectsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getProjects();
      setProjects(data.projects || data.data || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to load projects", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadProjects);
  }, [loadProjects]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void loadProjects();
    }, 15000);

    const handleFocus = () => {
      void loadProjects();
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadProjects]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this project?");
    if (!confirmed) return;

    try {
      await deleteProject(id);
      showToast("Project deleted", "success");
      await loadProjects();
    } catch (error) {
      showToast(error.response?.data?.message || "Delete failed", "error");
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Projects</h1>
            <p className="text-sm text-slate-500">Create, review, and assign project work.</p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/projects/create")}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-sm font-bold"
          >
            Add Project
          </button>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-56 rounded-3xl bg-slate-200 animate-pulse" />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
            No projects found.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard
                key={project._id || project.id}
                project={project}
                progress={project.progress}
                role="admin"
                onDetailClick={() => router.push(`/projects/${project._id || project.id}`)}
                onEditClick={() => router.push(`/projects/${project._id || project.id}`)}
                onDeleteClick={() => handleDelete(project._id || project.id)}
              />
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
