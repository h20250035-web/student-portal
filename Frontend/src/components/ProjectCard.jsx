import React from "react";

export default function ProjectCard({ project, progress, role, onDetailClick, onEditClick, onDeleteClick, onAssignClick }) {
  const isHigh = project.priority === "High";
  const isMed = project.priority === "Medium";

  return (
    <div className="backdrop-blur-xl bg-white/5 border border-white/10 p-6 rounded-3xl shadow-xl hover:shadow-cyan-500/5 transition-all duration-300 flex flex-col justify-between space-y-4">
      <div className="space-y-2">
        <div className="flex justify-between items-start">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-400">
            {project.category}
          </span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            isHigh
              ? "bg-rose-950/55 text-rose-400 border border-rose-800/20"
              : isMed
              ? "bg-amber-950/55 text-amber-400 border border-amber-800/20"
              : "bg-cyan-950/55 text-cyan-400 border border-cyan-800/20"
          }`}>
            {project.priority}
          </span>
        </div>

        <h3 className="text-lg font-bold text-white truncate">{project.title}</h3>
        <p className="text-xs text-slate-400 line-clamp-2">{project.description}</p>
      </div>

      <div className="space-y-3 pt-3 border-t border-white/5">
        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-slate-400 font-medium">
            <span>Progress</span>
            <span>{progress ?? 0}%</span>
          </div>
          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-cyan-400 to-violet-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${progress ?? 0}%` }}
            />
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] text-slate-400">
          <span>Due: {new Date(project.dueDate).toLocaleDateString()}</span>
          <span>Status: {project.status}</span>
        </div>

        {role === "admin" && (
          <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
            <div className="rounded-xl bg-white/5 p-2">
              <span className="block font-bold text-slate-300">{project.assignmentCount ?? 0}</span>
              <span>Assigned</span>
            </div>
            <div className="rounded-xl bg-white/5 p-2">
              <span className="block font-bold text-violet-300">{project.pendingSubmissions ?? 0}</span>
              <span>Pending Reviews</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2 pt-2 justify-end">
          {onDetailClick && (
            <button
              onClick={onDetailClick}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs text-white font-semibold transition"
            >
              Details
            </button>
          )}

          {role === "admin" && (
            <>
              {onAssignClick && (
                <button
                  onClick={onAssignClick}
                  className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-xs text-white font-bold transition"
                >
                  Assign
                </button>
              )}
              {onEditClick && (
                <button
                  onClick={onEditClick}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-semibold transition"
                >
                  Edit
                </button>
              )}
              {onDeleteClick && (
                <button
                  onClick={onDeleteClick}
                  className="px-3 py-1.5 rounded-xl bg-rose-950/55 hover:bg-rose-900/55 text-xs text-rose-400 font-semibold transition border border-rose-800/20"
                >
                  Delete
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
