"use client";

import React, { useEffect, useState } from "react";
import AdminLayout from "../../../components/AdminLayout";
import { assignTask } from "../../../services/assignmentService";
import { getStudents } from "../../../services/studentService";
import { getTasks } from "../../../services/taskService";
import { useToast } from "../../../context/ToastContext";

export default function AssignTaskPage() {
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [formData, setFormData] = useState({
    student: "",
    task: "",
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [studentData, taskData] = await Promise.all([
          getStudents({ limit: 200 }),
          getTasks({ limit: 200 }),
        ]);
        setStudents(studentData.students || []);
        setTasks(taskData.tasks || []);
      } catch {
        showToast("Failed to load students or tasks", "error");
      }
    };
    fetchData();
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    showToast("Issuing assignment...", "loading");

    try {
      const response = await assignTask(formData);
      showToast(response.message || "Task assigned successfully!", "success");
      setFormData({ student: "", task: "" });
    } catch (error) {
      showToast(error.response?.data?.message || "Failed to issue assignment", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-slate-800">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-800">Issue Task Assignment</h1>
            <p className="text-slate-500 text-xs mt-1">Link a transportation task directive to a registered student operator.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Select Student Operator
              </label>
              <select
                value={formData.student}
                onChange={(e) => setFormData({ ...formData, student: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:border-cyan-500 outline-none transition"
                required
              >
                <option value="">— Choose Student —</option>
                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name} ({student.rollNumber})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Select Task Directive
              </label>
              <select
                value={formData.task}
                onChange={(e) => setFormData({ ...formData, task: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:border-cyan-500 outline-none transition"
                required
              >
                <option value="">— Choose Task —</option>
                {tasks.map((task) => (
                  <option key={task._id} value={task._id}>
                    {task.title} [{task.priority}]
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 flex gap-4">
              <a
                href="/assignments/list"
                className="px-6 py-3 border border-slate-200 hover:bg-slate-50 transition rounded-xl text-slate-700 font-bold text-xs"
              >
                Cancel
              </a>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-bold text-xs shadow-md"
              >
                {loading ? "Issuing Assignment..." : "🚀 Issue Assignment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}