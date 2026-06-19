const mongoose = require("mongoose");
const { ASSIGNMENT_STATUSES, SAFE_TEXT_REGEX } = require("../utils/validation");

const assignmentSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      enum: ASSIGNMENT_STATUSES,
      default: "NOT_STARTED",
    },
    submissionFiles: [
      {
        originalName: { type: String, required: true },
        fileName: { type: String, required: true },
        path: { type: String, required: true },
        mimeType: { type: String, required: true },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    reviewComments: [
      {
        reviewer: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },
        message: {
          type: String,
          required: true,
          trim: true,
          minlength: 2,
          maxlength: 1000,
          match: SAFE_TEXT_REGEX,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    studentComment: {
      type: String,
      trim: true,
      maxlength: 1000,
      match: SAFE_TEXT_REGEX,
    },
  },
  {
    timestamps: true,
  }
);

assignmentSchema.index({ student: 1, task: 1 }, { unique: true });
assignmentSchema.index({ createdBy: 1, createdAt: -1 });
assignmentSchema.index({ student: 1, status: 1 });

module.exports = mongoose.model("Assignment", assignmentSchema);
