"use client";

import React from "react";
import AdminLayout from "../../../components/AdminLayout";
import TaskForm from "../../../components/TaskForm";

export default function AddTaskPage() {
  return (
    <AdminLayout>
      <TaskForm />
    </AdminLayout>
  );
}