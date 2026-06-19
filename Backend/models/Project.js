const mongoose = require("mongoose");
const {
  SAFE_TEXT_REGEX,
  PRIORITIES,
  TASK_STATUSES,
} = require("../utils/validation");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 120,
      match: SAFE_TEXT_REGEX,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1500,
      match: SAFE_TEXT_REGEX,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
      match: SAFE_TEXT_REGEX,
    },
    priority: {
      type: String,
      enum: PRIORITIES,
      default: "Medium",
    },
    dueDate: {
      type: Date,
      required: true,
    },
    teamSize: {
      type: Number,
      min: 1,
      max: 10,
      validate: Number.isInteger,
      default: 1,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: TASK_STATUSES,
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ createdBy: 1, title: 1 }, { unique: true });

module.exports = mongoose.model("Project", projectSchema);
