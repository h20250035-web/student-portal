const mongoose = require("mongoose");
const {
  SAFE_TEXT_REGEX,
  PRIORITIES,
  TASK_STATUSES,
} = require("../utils/validation");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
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

    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 1000,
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
taskSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model(
  "Task",
  taskSchema
);
