const mongoose = require("mongoose");
const { PROJECT_ASSIGNMENT_STATUSES } = require("../utils/validation");

const projectAssignmentSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: PROJECT_ASSIGNMENT_STATUSES,
      default: "NOT_STARTED",
    },
    progress: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
      validate: Number.isInteger,
    },
  },
  {
    timestamps: true,
  }
);

projectAssignmentSchema.index({ project: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("ProjectAssignment", projectAssignmentSchema);
