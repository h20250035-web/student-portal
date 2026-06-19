"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "../../../components/AdminLayout";
import { getTasks, deleteTask } from "../../../services/taskService";
import { useToast } from "../../../context/ToastContext";

export default function TaskListPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getTasks({
        search,
        priority,
        status,
        page,
        limit: 10,
      });
      setTasks(data.tasks || []);
      setTotalPages(data.pages || 1);
      setTotalTasks(data.total || 0);
    } catch {
      showToast("Failed to fetch tasks catalog", "error");
    } finally {
      setLoading(false);
    }
  }, [search, priority, status, page, showToast]);

  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!mounted) return;
      await fetchTasks();
    };
    run();
    return () => { mounted = false; };
  }, [fetchTasks]); // refetch on page or filter changes

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchTasks();
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task? All student assignments linked to this task will be permanently deleted."
    );
    if (!confirmDelete) return;

    try {
      const response = await deleteTask(id);
      showToast(response.message || "Task deleted successfully!", "success");
      fetchTasks();
    } catch (error) {
      showToast("Failed to delete task", "error");
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Task Directives Directory</h1>
            <p className="text-slate-500 text-xs mt-1">Manage and assign tasks related to route directives and fleet tracking.</p>
          </div>
          <a
            href="/tasks/add"
            className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-semibold text-xs shadow-md text-center"
          >
            ➕ Publish New Task
          </a>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:max-w-md">
            <input
              type="text"
              placeholder="Search by Title, Category, or Description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 p-3 rounded-xl border border-slate-200 text-slate-800 placeholder-slate-400 text-sm focus:border-cyan-500 outline-none transition bg-slate-50"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 transition rounded-xl text-white text-xs font-semibold"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            {/* Priority Filter */}
            <select
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Priorities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>

            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-slate-500 animate-pulse">
              Fetching tasks directory...
            </div>
          ) : tasks.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <span className="text-3xl block mb-2">📋</span>
              No tasks found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-slate-700 text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
                    <th className="p-4">Title</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Priority</th>
                    <th className="p-4">Due Date</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tasks.map((task) => (
                    <tr key={task._id} className="hover:bg-slate-50/55 transition">
                      <td className="p-4 font-bold text-slate-800">
                        <div>
                          <div className="font-bold">{task.title}</div>
                          <div className="text-[11px] text-slate-400 font-normal line-clamp-1">{task.description}</div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-500">{task.category}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          task.priority === "High"
                            ? "bg-rose-100 text-rose-800"
                            : task.priority === "Medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-cyan-100 text-cyan-800"
                        }`}>
                          {task.priority}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          task.status === "Completed"
                            ? "bg-emerald-100 text-emerald-800"
                            : task.status === "In Progress"
                            ? "bg-cyan-100 text-cyan-800"
                            : "bg-slate-100 text-slate-500"
                        }`}>
                          {task.status || "Pending"}
                        </span>
                      </td>
                      <td className="p-4 flex gap-2 justify-center">
                        <button
                          onClick={() => router.push(`/tasks/edit/${task._id}`)}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(task._id)}
                          className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg text-xs font-bold transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          <div className="p-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 bg-slate-50/50">
            <span>Showing Page {page} of {totalPages} ({totalTasks} tasks total)</span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg disabled:opacity-50 font-bold transition"
              >
                Previous
              </button>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="px-3.5 py-2 border border-slate-200 bg-white hover:bg-slate-50 rounded-lg disabled:opacity-50 font-bold transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}