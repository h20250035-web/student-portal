"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "../../../components/AdminLayout";
import ProjectForm from "../../../components/ProjectForm";
import { createProject } from "../../../services/projectService";
import { useToast } from "../../../context/ToastContext";

export default function CreateProjectPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (projectData) => {
    try {
      setSaving(true);
      await createProject(projectData);
      showToast("Project created", "success");
      router.push("/projects");
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to create project", "error");
      setSaving(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create Project</h1>
          <p className="text-sm text-slate-500">Set the project details and milestone schedule.</p>
        </div>
        <ProjectForm
          onSubmit={handleSubmit}
          onCancel={() => router.push("/projects")}
          submitLabel={saving ? "Saving..." : "Create Project"}
        />
      </div>
    </AdminLayout>
  );
}
