"use client";

import React from "react";
import { useParams } from "next/navigation";
import AdminLayout from "../../../../components/AdminLayout";
import StudentForm from "../../../../components/StudentForm";

export default function EditStudentPage() {
  const params = useParams();
  const id = params?.id;

  return (
    <AdminLayout>
      <StudentForm studentId={id} />
    </AdminLayout>
  );
}
