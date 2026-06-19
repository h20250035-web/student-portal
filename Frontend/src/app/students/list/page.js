"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminLayout from "../../../components/AdminLayout";
import { getStudents, deleteStudent } from "../../../services/studentService";
import { useToast } from "../../../context/ToastContext";

export default function StudentListPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await getStudents({
        search,
        semester,
        status,
        page,
        limit: 10,
      });
      setStudents(data.students || []);
      setTotalPages(data.pages || 1);
      setTotalStudents(data.total || 0);
    } catch {
      showToast("Failed to fetch students directory", "error");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    let mounted = true;
    const run = async () => {
      if (!mounted) return;
      await fetchStudents();
    };
    run();
    return () => { mounted = false; };
  }, [page, semester, status]); // refetch when page or filters change

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchStudents();
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student? All their assignments will be permanently deleted."
    );
    if (!confirmDelete) return;

    try {
      const response = await deleteStudent(id);
      showToast(response.message || "Student deleted successfully!", "success");
      fetchStudents();
    } catch (error) {
      showToast("Failed to delete student", "error");
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Add student link */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Student Registry Directory</h1>
            <p className="text-slate-500 text-xs mt-1">Manage, search, and assign tasks to registered student operators.</p>
          </div>
          <a
            href="/students/add"
            className="px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-violet-600 hover:opacity-90 transition rounded-xl text-white font-semibold text-xs shadow-md text-center"
          >
            ➕ Register New Student
          </a>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
          <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:max-w-md">
            <input
              type="text"
              placeholder="Search by Name, Email, or Roll No..."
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
            {/* Semester Filter */}
            <select
              value={semester}
              onChange={(e) => { setSemester(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Semesters</option>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                <option key={s} value={s}>Semester {s}</option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="p-3 rounded-xl border border-slate-200 text-slate-700 text-xs bg-slate-50 outline-none focus:border-cyan-500 transition"
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {/* Directory Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center text-slate-500 animate-pulse">
              Fetching student listings...
            </div>
          ) : students.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <span className="text-3xl block mb-2">👤</span>
              No students found matching your criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-slate-700 text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[11px] tracking-wider">
                    <th className="p-4">Name</th>
                    <th className="p-4">Roll Number</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Mobile</th>
                    <th className="p-4">Semester</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {students.map((student) => (
                    <tr key={student._id} className="hover:bg-slate-50/55 transition">
                      <td className="p-4 font-bold text-slate-800">{student.name}</td>
                      <td className="p-4 font-semibold text-slate-600">{student.rollNumber}</td>
                      <td className="p-4 text-slate-500">{student.email}</td>
                      <td className="p-4 text-slate-500">{student.mobile}</td>
                      <td className="p-4">Semester {student.semester}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          student.status === "active"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}>
                          {student.status || "active"}
                        </span>
                      </td>
                      <td className="p-4 flex gap-2 justify-center">
                        <button
                          onClick={() => router.push(`/students/edit/${student._id}`)}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(student._id)}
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
            <span>Showing Page {page} of {totalPages} ({totalStudents} students total)</span>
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