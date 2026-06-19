const mongoose = require("mongoose");
const {
  NAME_REGEX,
  MOBILE_REGEX,
  EMAIL_REGEX,
  ROLL_REGEX,
  STUDENT_STATUSES,
} = require("../utils/validation");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
      match: NAME_REGEX,
    },

    rollNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
      match: ROLL_REGEX,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: EMAIL_REGEX,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
      match: MOBILE_REGEX,
    },

    semester: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
      validate: Number.isInteger,
    },

    password: {
      type: String,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    status: {
      type: String,
      enum: STUDENT_STATUSES,
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);
studentSchema.index({ createdBy: 1, createdAt: -1 });

module.exports = mongoose.model("Student", studentSchema);
