import React, { useState } from "react";
import { trimPayload, validateProjectForm } from "../utils/validation";

export default function ProjectForm({ initialData, onSubmit, onCancel, submitLabel = "Submit" }) {
  const initialForm = {
    title: "",
    description: "",
    category: "",
    priority: "Medium",
    dueDate: "",
    teamSize: 1,
    ...(initialData
      ? {
          title: initialData.title || "",
          description: initialData.description || "",
          category: initialData.category || "",
          priority: initialData.priority || "Medium",
          dueDate: initialData.dueDate
            ? new Date(initialData.dueDate).toISOString().split("T")[0]
            : "",
          teamSize: initialData.teamSize || 1,
        }
      : {}),
  };

  const initialMilestones = initialData?.milestones
    ? initialData.milestones.map((m) => ({
        ...m,
        dueDate: m.dueDate ? new Date(m.dueDate).toISOString().split("T")[0] : "",
      }))
    : [];

  return (
    <ProjectFormFields
      key={initialData?._id || initialData?.id || "new-project"}
      initialForm={initialForm}
      initialMilestones={initialMilestones}
      onSubmit={onSubmit}
      onCancel={onCancel}
      submitLabel={submitLabel}
    />
  );
}

function ProjectFormFields({ initialForm, initialMilestones, onSubmit, onCancel, submitLabel }) {
  const [form, setForm] = useState(initialForm);
  const [milestones, setMilestones] = useState(initialMilestones);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const runValidation = (nextForm, nextMilestones) => {
    const nextErrors = validateProjectForm(nextForm, nextMilestones, { edit: !!initialForm._id });
    setErrors(nextErrors);
    return nextErrors;
  };

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
    runValidation(next, milestones);
  };

  const addMilestone = () => {
    setMilestones([...milestones, { title: "", description: "", dueDate: "" }]);
  };

  const removeMilestone = (index) => {
    setMilestones(milestones.filter((_, i) => i !== index));
  };

  const handleMilestoneChange = (index, field, value) => {
    const updated = [...milestones];
    updated[index][field] = value;
    setMilestones(updated);
    setTouched((prev) => ({ ...prev, [`milestones.${index}.${field}`]: true }));
    runValidation(form, updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = runValidation(form, milestones);
    setTouched({
      title: true,
      category: true,
      description: true,
      priority: true,
      dueDate: true,
      teamSize: true,
      ...Object.fromEntries(
        milestones.flatMap((_, index) => [
          [`milestones.${index}.title`, true],
          [`milestones.${index}.description`, true],
          [`milestones.${index}.dueDate`, true],
        ])
      ),
    });
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit({
      ...trimPayload(form),
      teamSize: Number(form.teamSize || 1),
      milestones: milestones.map((m) => trimPayload(m)),
    });
  };

  const visibleError = (field) => touched[field] && errors[field];
  const inputClass = (field) =>
    `w-full p-3 rounded-xl border text-sm focus:border-cyan-500 outline-none ${
      visibleError(field) ? "border-rose-500" : "border-slate-200"
    }`;
  const compactInputClass = (field) =>
    `w-full p-2.5 rounded-xl border text-xs bg-white focus:border-cyan-500 outline-none ${
      visibleError(field) ? "border-rose-500" : "border-slate-200"
    }`;
  const submitDisabled = Object.keys(validateProjectForm(form, milestones, { edit: !!initialForm._id })).length > 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Project Title</label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Route Optimization Analysis"
            className={inputClass("title")}
            required
          />
          <FieldError message={visibleError("title")} />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Category</label>
          <input
            type="text"
            name="category"
            value={form.category}
            onChange={handleChange}
            placeholder="e.g. Traffic Systems, Logistics"
            className={inputClass("category")}
            required
          />
          <FieldError message={visibleError("category")} />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Priority</label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className={inputClass("priority")}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
          <FieldError message={visibleError("priority")} />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Project Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={form.dueDate}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            className={inputClass("dueDate")}
            required
          />
          <FieldError message={visibleError("dueDate")} />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Team Size</label>
          <input
            type="number"
            name="teamSize"
            min="1"
            max="10"
            value={form.teamSize}
            onChange={handleChange}
            className={inputClass("teamSize")}
            required
          />
          <FieldError message={visibleError("teamSize")} />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Description</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="4"
          placeholder="Detailed description of the project guidelines..."
          className={inputClass("description")}
          required
        />
        <FieldError message={visibleError("description")} />
      </div>

      {/* Milestones Manager */}
      <div className="pt-4 border-t border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-slate-700">Project Milestones</h3>
          <button
            type="button"
            onClick={addMilestone}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 transition rounded-xl text-white text-xs font-semibold"
          >
            ➕ Add Milestone
          </button>
        </div>

        {milestones.length === 0 ? (
          <p className="text-sm text-slate-400">No milestones added yet. Click Add Milestone to partition the project.</p>
        ) : (
          <div className="space-y-4">
            {milestones.map((m, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl relative space-y-3">
                <button
                  type="button"
                  onClick={() => removeMilestone(idx)}
                  className="absolute top-4 right-4 text-xs font-bold text-rose-500 hover:underline"
                >
                  Remove
                </button>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Milestone Title</label>
                    <input
                      type="text"
                      value={m.title}
                      onChange={(e) => handleMilestoneChange(idx, "title", e.target.value)}
                      placeholder="e.g. Route mapping analysis"
                      className={compactInputClass(`milestones.${idx}.title`)}
                      required
                    />
                    <FieldError message={visibleError(`milestones.${idx}.title`)} />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Due Date</label>
                    <input
                      type="date"
                      value={m.dueDate}
                      onChange={(e) => handleMilestoneChange(idx, "dueDate", e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className={compactInputClass(`milestones.${idx}.dueDate`)}
                      required
                    />
                    <FieldError message={visibleError(`milestones.${idx}.dueDate`)} />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1">Description</label>
                  <textarea
                    value={m.description}
                    onChange={(e) => handleMilestoneChange(idx, "description", e.target.value)}
                    placeholder="e.g. Describe deliverable expectations..."
                    rows="2"
                    className={compactInputClass(`milestones.${idx}.description`)}
                    required
                  />
                  <FieldError message={visibleError(`milestones.${idx}.description`)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="pt-4 border-t border-slate-200 flex gap-3 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-xs"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitDisabled}
          className="px-8 py-3 bg-gradient-to-r from-cyan-600 to-violet-600 hover:opacity-90 text-white font-bold rounded-xl text-xs shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}

function FieldError({ message }) {
  if (!message) return null;
  return <p className="mt-1 text-xs font-semibold text-rose-500">{message}</p>;
}
