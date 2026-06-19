const mongoose = require("mongoose");
const { SAFE_TEXT_REGEX, SUBMISSION_REVIEW_STATUSES } = require("../utils/validation");

const projectSubmissionSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    milestone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ProjectMilestone",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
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
    studentComment: {
      type: String,
      trim: true,
      maxlength: 1000,
      match: SAFE_TEXT_REGEX,
    },
    status: {
      type: String,
      enum: ["SUBMITTED", ...SUBMISSION_REVIEW_STATUSES],
      default: "SUBMITTED",
    },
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
  },
  {
    timestamps: true,
  }
);

projectSubmissionSchema.index({ project: 1, milestone: 1, student: 1 }, { unique: true });

module.exports = mongoose.model("ProjectSubmission", projectSubmissionSchema);
