"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addTask, getTaskById, updateTask } from "../services/taskService";
import { useToast } from "../context/ToastContext";
import { trimPayload, validateTaskForm } from "../utils/validation";

export default function TaskForm({ taskId }) {
  const router = useRouter();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    priority: "Medium",
    dueDate: "",
    description: "",
    status: "Pending",
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!taskId);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!taskId) return;

    const fetchTask = async () => {
      try {
        setInitialLoading(true);
        const data = await getTaskById(taskId);
        if (data && data.task) {
          // Format date string for HTML input (YYYY-MM-DD)
          const formattedDate = data.task.dueDate 
            ? new Date(data.task.dueDate).toISOString().split("T")[0] 
            : "";

          setFormData({
            title: data.task.title || "",
            category: data.task.category || "",
            priority: data.task.priority || "Medium",
            dueDate: formattedDate,
            description: data.task.description || "",
            status: data.task.status || "Pending",
          });
        }
      } catch {
        setError("Unable to load task data.");
        showToast("Failed to fetch task details", "error");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchTask();
  }, [taskId, showToast]);

  const runValidation = (data) => {
    const errors = validateTaskForm(data, { edit: !!taskId });
    setFieldErrors(errors);
    return errors;
  };

  const handleChange = (e) => {
    const next = {
      ...formData,
      [e.target.name]: e.target.value,
    };
    setFormData(next);
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
    runValidation(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = runValidation(formData);
    setTouched(Object.fromEntries(Object.keys(formData).map((key) => [key, true])));
    if (Object.keys(errors).length > 0) {
      showToast("Please fix the highlighted task fields", "error");
      return;
    }
    setLoading(true);
    showToast(taskId ? "Saving task directive changes..." : "Publishing task directive...", "loading");

    try {
      if (taskId) {
        const response = await updateTask(taskId, trimPayload(formData));
        showToast(response.message || "Task directive updated successfully!", "success");
        router.push("/tasks/list");
      } else {
        const response = await addTask(trimPayload(formData));
        showToast(response.message || "Task directive published successfully!", "success");
        setFormData({
          title: "",
          category: "",
          priority: "Medium",
          dueDate: "",
          description: "",
          status: "Pending",
        });
        router.push("/tasks/list");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to submit task details", "error");
    } finally {
      setLoading(false);
    }
  };
  const visibleError = (field) => touched[field] && fieldErrors[field];
  const inputClass = (field) =>
    `w-full p-3 rounded-xl border bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-cyan-500 outline-none transition ${
      visibleError(field) ? "border-rose-500" : "border-slate-200"
    }`;
  const isSubmitDisabled = loading || Object.keys(validateTaskForm(formData, { edit: !!taskId })).length > 0;

  if (initialLoading) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center text-slate-500 animate-pulse py-20">
        Loading task details...
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center text-rose-500 py-20">
        <span className="text-3xl block mb-2">⚠️</span>
        {error}
        <div className="mt-6">
          <button
            onClick={() => router.push("/tasks/list")}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
          >
            Back to Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-slate-800">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800">
            {taskId ? "Modify Task Directive" : "Publish Task Directive"}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            {taskId 
              ? "Update directive specifications or status configurations." 
              : "Create a transportation duty task to assign to registered student operators."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Task Title
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g. Morning Route Bus Check"
              value={formData.title}
              onChange={handleChange}
              className={inputClass("title")}
              required
            />
            <FieldError message={visibleError("title")} />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Category
              </label>
              <input
                type="text"
                name="category"
                placeholder="e.g. Fleet Inspection"
                value={formData.category}
                onChange={handleChange}
                className={inputClass("category")}
                required
              />
              <FieldError message={visibleError("category")} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Priority Level
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className={inputClass("priority")}
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
              <FieldError message={visibleError("priority")} />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Due Date
              </label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                min={new Date().toISOString().split("T")[0]}
                className={inputClass("dueDate")}
                required
              />
              <FieldError message={visibleError("dueDate")} />
            </div>

            {taskId && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Task Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass("status")}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
                <FieldError message={visibleError("status")} />
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Task Description
            </label>
            <textarea
              name="description"
              placeholder="Detailed description of the task directive and operator requirements..."
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className={inputClass("description")}
              required
            />
            <FieldError message={visibleError("description")} />
          </div>

          <div className="pt-4 flex gap-4">
            <button
              type="button"
              onClick={() => router.push("/tasks/list")}
              className="px-6 py-3 border border-slate-200 hover:bg-slate-50 transition rounded-xl text-slate-700 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="flex-1 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-bold text-xs shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading 
                ? (taskId ? "Saving..." : "Publishing...") 
                : (taskId ? "💾 Save Changes" : "🚀 Publish Task Directive")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-semibold text-rose-500">{message}</p>;
}
