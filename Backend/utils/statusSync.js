const Assignment = require("../models/Assignment");
const Task = require("../models/Task");
const Project = require("../models/Project");
const ProjectAssignment = require("../models/ProjectAssignment");
const ProjectMilestone = require("../models/ProjectMilestone");
const ProjectSubmission = require("../models/ProjectSubmission");

const ACTIVE_ASSIGNMENT_STATUSES = [
  "IN_PROGRESS",
  "SUBMITTED",
  "REVISION_REQUIRED",
  "RESUBMITTED",
  "COMPLETED",
];

const syncTaskStatus = async (taskId) => {
  if (!taskId) return null;

  const assignments = await Assignment.find({ task: taskId }).select("status");
  let status = "Pending";

  if (assignments.length > 0 && assignments.every((item) => item.status === "COMPLETED")) {
    status = "Completed";
  } else if (assignments.some((item) => ACTIVE_ASSIGNMENT_STATUSES.includes(item.status))) {
    status = "In Progress";
  }

  return Task.findByIdAndUpdate(taskId, { status }, { new: true, runValidators: true });
};

const syncProjectMilestoneStatus = async (milestoneId) => {
  if (!milestoneId) return null;

  const milestone = await ProjectMilestone.findById(milestoneId).select("project");
  if (!milestone) return null;

  const [assignmentCount, submissions] = await Promise.all([
    ProjectAssignment.countDocuments({ project: milestone.project }),
    ProjectSubmission.find({ milestone: milestoneId }).select("status"),
  ]);

  let status = "NOT_STARTED";
  if (
    assignmentCount > 0 &&
    submissions.length >= assignmentCount &&
    submissions.every((item) => item.status === "APPROVED")
  ) {
    status = "COMPLETED";
  } else if (submissions.length > 0) {
    status = "IN_PROGRESS";
  }

  return ProjectMilestone.findByIdAndUpdate(
    milestoneId,
    { status },
    { new: true, runValidators: true }
  );
};

const syncProjectAssignmentProgress = async (projectId, studentId) => {
  if (!projectId || !studentId) return null;

  const [milestones, submissions] = await Promise.all([
    ProjectMilestone.find({ project: projectId }).select("_id"),
    ProjectSubmission.find({ project: projectId, student: studentId }).select("status milestone"),
  ]);

  const total = milestones.length;
  const approved = submissions.filter((item) => item.status === "APPROVED").length;
  const progress = total > 0 ? Math.round((approved / total) * 100) : 0;
  const hasActivity = submissions.length > 0;
  const hasRevision = submissions.some((item) => item.status === "REVISION_REQUIRED");
  const hasSubmitted = submissions.some((item) => item.status === "SUBMITTED");

  let status = "NOT_STARTED";
  if (progress === 100 && total > 0) {
    status = "COMPLETED";
  } else if (hasActivity || hasSubmitted || hasRevision) {
    status = "IN_PROGRESS";
  }

  return ProjectAssignment.findOneAndUpdate(
    { project: projectId, student: studentId },
    { progress, status },
    { new: true, runValidators: true }
  );
};

const syncProjectStatus = async (projectId) => {
  if (!projectId) return null;

  const assignments = await ProjectAssignment.find({ project: projectId }).select("status progress");
  let status = "Pending";

  if (assignments.length > 0 && assignments.every((item) => item.status === "COMPLETED")) {
    status = "Completed";
  } else if (assignments.some((item) => item.status !== "NOT_STARTED" || item.progress > 0)) {
    status = "In Progress";
  }

  return Project.findByIdAndUpdate(projectId, { status }, { new: true, runValidators: true });
};

const syncProjectSubmissionCascade = async ({ projectId, studentId, milestoneId }) => {
  await syncProjectMilestoneStatus(milestoneId);
  await syncProjectAssignmentProgress(projectId, studentId);
  return syncProjectStatus(projectId);
};

module.exports = {
  syncTaskStatus,
  syncProjectStatus,
  syncProjectAssignmentProgress,
  syncProjectMilestoneStatus,
  syncProjectSubmissionCascade,
};
