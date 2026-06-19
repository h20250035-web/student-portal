"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentLayout from "../../components/StudentLayout";
import ProjectCard from "../../components/ProjectCard";
import { getStudentProjects } from "../../services/projectService";
import { useToast } from "../../context/ToastContext";

export default function StudentProjectsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getStudentProjects();
      setAssignments(data.assignments || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to load projects", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void Promise.resolve().then(loadProjects);
  }, [loadProjects]);

  return (
    <StudentLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Projects</h1>
          <p className="text-sm text-slate-400">Track assigned project milestones and submissions.</p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="h-56 rounded-3xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : assignments.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-slate-400">
            No projects assigned yet.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {assignments.map((assignment) => {
              const project = assignment.project;
              return (
                <ProjectCard
                  key={assignment._id}
                  project={project}
                  progress={assignment.progress}
                  role="student"
                  onDetailClick={() => router.push(`/student-projects/${project._id || project.id}`)}
                />
              );
            })}
          </div>
        )}
      </div>
    </StudentLayout>
  );
}
