"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { addStudent, getStudentById, updateStudent } from "../services/studentService";
import { useToast } from "../context/ToastContext";
import { trimPayload, validateStudentForm } from "../utils/validation";

export default function StudentForm({ studentId }) {
  const router = useRouter();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState({
    name: "",
    rollNumber: "",
    email: "",
    mobile: "",
    semester: "",
    password: "",
    status: "active",
  });

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!!studentId);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (!studentId) return;

    const fetchStudent = async () => {
      try {
        setInitialLoading(true);
        const data = await getStudentById(studentId);
        if (data && data.student) {
          setFormData({
            name: data.student.name || "",
            rollNumber: data.student.rollNumber || "",
            email: data.student.email || "",
            mobile: data.student.mobile || "",
            semester: data.student.semester || "",
            password: "", // password remains empty on edit unless changing
            status: data.student.status || "active",
          });
        }
      } catch {
        setError("Unable to load student data.");
        showToast("Failed to fetch student details", "error");
      } finally {
        setInitialLoading(false);
      }
    };

    fetchStudent();
  }, [studentId, showToast]);

  const runValidation = (data) => {
    const errors = validateStudentForm(data, { edit: !!studentId });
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
      showToast("Please fix the highlighted student fields", "error");
      return;
    }
    setLoading(true);
    showToast(studentId ? "Updating student operator..." : "Enrolling student operator...", "loading");

    try {
      if (studentId) {
        const updatePayload = trimPayload({ ...formData, semester: Number(formData.semester) });
        if (!updatePayload.password) {
          delete updatePayload.password; // do not update password if left blank
        }
        const response = await updateStudent(studentId, updatePayload);
        showToast(response.message || "Student operator details updated successfully!", "success");
        router.push("/students/list");
      } else {
        const response = await addStudent(trimPayload({ ...formData, semester: Number(formData.semester) }));
        showToast(response.message || "Student operator registered successfully!", "success");
        setFormData({
          name: "",
          rollNumber: "",
          email: "",
          mobile: "",
          semester: "",
          password: "",
          status: "active",
        });
        router.push("/students/list");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to submit student details", "error");
    } finally {
      setLoading(false);
    }
  };
  const visibleError = (field) => touched[field] && fieldErrors[field];
  const inputClass = (field) =>
    `w-full p-3 rounded-xl border bg-slate-50 text-slate-800 placeholder-slate-400 focus:border-cyan-500 outline-none transition ${
      visibleError(field) ? "border-rose-500" : "border-slate-200"
    }`;
  const isSubmitDisabled = loading || Object.keys(validateStudentForm(formData, { edit: !!studentId })).length > 0;

  if (initialLoading) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center text-slate-500 animate-pulse py-20">
        Loading student details...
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
            onClick={() => router.push("/students/list")}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition"
          >
            Back to Directory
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
            {studentId ? "Modify Student Operator Details" : "Enroll Student Operator"}
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            {studentId 
              ? "Update details or status for this driving operator account." 
              : "Register a new student account to issue driving task directives."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Student Full Name
              </label>
              <input
                type="text"
                name="name"
                placeholder="e.g. John Doe"
                value={formData.name}
                onChange={handleChange}
                className={inputClass("name")}
                required
              />
              <FieldError message={visibleError("name")} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Roll Number / Identifier
              </label>
              <input
                type="text"
                name="rollNumber"
                placeholder="e.g. TR202608"
                value={formData.rollNumber}
                onChange={handleChange}
                className={inputClass("rollNumber")}
                required
              />
              <FieldError message={visibleError("rollNumber")} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                placeholder="operator@college.edu"
                value={formData.email}
                onChange={handleChange}
                className={inputClass("email")}
                required
              />
              <FieldError message={visibleError("email")} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Mobile Number
              </label>
              <input
                type="text"
                name="mobile"
                placeholder="e.g. 9876543210"
                value={formData.mobile}
                onChange={handleChange}
                maxLength={10}
                className={inputClass("mobile")}
                required
              />
              <FieldError message={visibleError("mobile")} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Current Semester
              </label>
              <input
                type="number"
                name="semester"
                placeholder="e.g. 4"
                value={formData.semester}
                onChange={handleChange}
                min="1"
                max="12"
                className={inputClass("semester")}
                required
              />
              <FieldError message={visibleError("semester")} />
            </div>

            {studentId ? (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Account Status
                </label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass("status")}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                <FieldError message={visibleError("status")} />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Temporary Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className={inputClass("password")}
                  required
                />
                <FieldError message={visibleError("password")} />
              </div>
            )}
          </div>

          {studentId && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Update Password (Optional)
              </label>
              <input
                type="password"
                name="password"
                placeholder="Leave blank to preserve current password"
                value={formData.password}
                onChange={handleChange}
                className={inputClass("password")}
              />
              <FieldError message={visibleError("password")} />
            </div>
          )}

          <div className="pt-4 flex gap-4">
            <button
              type="button"
              onClick={() => router.push("/students/list")}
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
                ? (studentId ? "Saving Changes..." : "Registering Account...") 
                : (studentId ? "💾 Save Changes" : "🚀 Enroll Operator Account")}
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
