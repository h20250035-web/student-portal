const mongoose = require("mongoose");
const { PROJECT_ASSIGNMENT_STATUSES, SAFE_TEXT_REGEX } = require("../utils/validation");

const projectMilestoneSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
      match: SAFE_TEXT_REGEX,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
      match: SAFE_TEXT_REGEX,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: PROJECT_ASSIGNMENT_STATUSES,
      default: "NOT_STARTED",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ProjectMilestone", projectMilestoneSchema);
