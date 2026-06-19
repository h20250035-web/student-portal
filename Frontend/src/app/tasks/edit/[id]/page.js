"use client";

import React from "react";
import { useParams } from "next/navigation";
import AdminLayout from "../../../../components/AdminLayout";
import TaskForm from "../../../../components/TaskForm";

export default function EditTaskPage() {
  const params = useParams();
  const id = params?.id;

  return (
    <AdminLayout>
      <TaskForm taskId={id} />
    </AdminLayout>
  );
}
