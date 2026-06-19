export const getStatusLabel = (status) => {
  if (!status) return "Unknown";
  return status.replace(/_/g, " ");
};

export const getStatusClasses = (status) => {
  switch (status) {
    case "COMPLETED":
      return "bg-emerald-950 text-emerald-400 border border-emerald-800/20";
    case "IN_PROGRESS":
    case "RESUBMITTED":
      return "bg-cyan-950 text-cyan-400 border border-cyan-800/20";
    case "REVISION_REQUIRED":
      return "bg-amber-950 text-amber-400 border border-amber-800/20";
    case "SUBMITTED":
      return "bg-violet-950 text-violet-400 border border-violet-800/20";
    default:
      return "bg-slate-800 text-slate-400 border border-slate-700/20";
  }
};
