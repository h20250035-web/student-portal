const mongoose = require("mongoose");
const {
  NAME_REGEX,
  MOBILE_REGEX,
  EMAIL_REGEX,
  SAFE_TEXT_REGEX,
} = require("../utils/validation");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
      match: NAME_REGEX,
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

    collegeName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
      match: SAFE_TEXT_REGEX,
    },

    department: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
      match: SAFE_TEXT_REGEX,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["admin", "student"],
      default: "admin",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);
