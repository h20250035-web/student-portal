const mongoose = require("mongoose");

const NAME_REGEX = /^[A-Za-z ]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLL_REGEX = /^[A-Za-z0-9]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
const SAFE_TEXT_REGEX = /^[A-Za-z0-9 .,!?()_\-/:&]+$/;
const PRIORITIES = ["Low", "Medium", "High"];
const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
const STUDENT_STATUSES = ["active", "inactive"];
const ASSIGNMENT_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "REVISION_REQUIRED",
  "RESUBMITTED",
  "COMPLETED",
];
const PROJECT_ASSIGNMENT_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"];
const SUBMISSION_REVIEW_STATUSES = ["APPROVED", "REVISION_REQUIRED"];

const normalizeEnumValue = (value, allowed) => {
  if (typeof value !== "string") return value;
  const normalized = value.trim().replace(/[\s-]+/g, "_").toUpperCase();
  return allowed.includes(normalized) ? normalized : value;
};

const normalizeAssignmentStatus = (value) =>
  normalizeEnumValue(value, ASSIGNMENT_STATUSES);

const normalizeProjectAssignmentStatus = (value) =>
  normalizeEnumValue(value, PROJECT_ASSIGNMENT_STATUSES);

const normalizeSubmissionReviewStatus = (value) =>
  normalizeEnumValue(value, SUBMISSION_REVIEW_STATUSES);

const sanitizeString = (value) =>
  String(value)
    .trim()
    .replace(/[<>"'`]/g, "");

const normalizeEmail = (value) => sanitizeString(value).toLowerCase();

const escapeRegex = (value) => sanitizeString(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isObjectId = (value) =>
  typeof value === "string" && mongoose.Types.ObjectId.isValid(value);

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const todayStart = () => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now;
};

const hasUnsafeMongoKey = (value) => {
  if (Array.isArray(value)) return value.some(hasUnsafeMongoKey);
  if (!isPlainObject(value)) return false;
  return Object.keys(value).some(
    (key) => key.startsWith("$") || key.includes(".") || hasUnsafeMongoKey(value[key])
  );
};

const validateNoUnexpectedFields = (source, allowed, errors) => {
  Object.keys(source || {}).forEach((key) => {
    if (!allowed.includes(key)) {
      errors[key] = "Unexpected field is not allowed";
    }
  });
};

const requiredString = (source, field, label, errors, min = 1, max = 100, pattern = null) => {
  const raw = source[field];
  if (typeof raw !== "string") {
    errors[field] = `${label} is required`;
    return undefined;
  }
  const value = sanitizeString(raw);
  if (value.length < min || value.length > max) {
    errors[field] = `${label} must be between ${min} and ${max} characters`;
    return undefined;
  }
  if (pattern && !pattern.test(value)) {
    errors[field] = `${label} contains invalid characters`;
    return undefined;
  }
  return value;
};

const optionalString = (source, field, label, errors, min = 1, max = 100, pattern = null) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredString(source, field, label, errors, min, max, pattern);
};

const requiredEmail = (source, field, errors) => {
  const value = requiredString(source, field, "Email", errors, 5, 254);
  if (!value) return undefined;
  const email = normalizeEmail(value);
  if (!EMAIL_REGEX.test(email)) {
    errors[field] = "Email must be a valid email address";
    return undefined;
  }
  return email;
};

const optionalEmail = (source, field, errors) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredEmail(source, field, errors);
};

const requiredPassword = (source, field, label, errors) => {
  const raw = source[field];
  if (typeof raw !== "string" || raw.trim().length === 0) {
    errors[field] = `${label} is required`;
    return undefined;
  }
  if (!PASSWORD_REGEX.test(raw)) {
    errors[field] =
      `${label} must be 8-72 characters and include uppercase, lowercase, number, and special character`;
    return undefined;
  }
  return raw;
};

const optionalPassword = (source, field, label, errors) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredPassword(source, field, label, errors);
};

const requiredInteger = (source, field, label, errors, min, max) => {
  const value = Number(source[field]);
  if (!Number.isInteger(value) || value < min || value > max) {
    errors[field] = `${label} must be an integer between ${min} and ${max}`;
    return undefined;
  }
  return value;
};

const optionalInteger = (source, field, label, errors, min, max) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredInteger(source, field, label, errors, min, max);
};

const requiredEnum = (source, field, label, allowed, errors) => {
  const value = requiredString(source, field, label, errors, 1, 50);
  if (!value) return undefined;
  if (!allowed.includes(value)) {
    errors[field] = `${label} must be one of: ${allowed.join(", ")}`;
    return undefined;
  }
  return value;
};

const optionalEnum = (source, field, label, allowed, errors) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredEnum(source, field, label, allowed, errors);
};

const requiredObjectId = (source, field, label, errors) => {
  const value = requiredString(source, field, label, errors, 1, 64);
  if (!value) return undefined;
  if (!isObjectId(value)) {
    errors[field] = `${label} is invalid`;
    return undefined;
  }
  return value;
};

const optionalObjectId = (source, field, label, errors) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredObjectId(source, field, label, errors);
};

const requiredFutureDate = (source, field, label, errors) => {
  const raw = source[field];
  const date = new Date(raw);
  if (!raw || Number.isNaN(date.getTime())) {
    errors[field] = `${label} must be a valid date`;
    return undefined;
  }
  if (date < todayStart()) {
    errors[field] = `${label} cannot be in the past`;
    return undefined;
  }
  return date;
};

const optionalFutureDate = (source, field, label, errors) => {
  if (source[field] === undefined || source[field] === null || source[field] === "") return undefined;
  return requiredFutureDate(source, field, label, errors);
};

const validateLogin = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["email", "password"], errors);
  const email = requiredEmail(body, "email", errors);
  const password =
    typeof body.password === "string" && body.password.length > 0 ? body.password : undefined;
  if (!password) errors.password = "Password is required";
  return { errors, value: { email, password } };
};

const validateStudentLogin = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["rollNumber", "password"], errors);
  const rollNumber = requiredString(body, "rollNumber", "Roll number or email", errors, 2, 254);
  const password =
    typeof body.password === "string" && body.password.length > 0 ? body.password : undefined;
  if (!password) errors.password = "Password is required";
  return { errors, value: { rollNumber, password } };
};

const validateAdmin = (body, partial = false) => {
  const errors = {};
  const allowed = ["name", "email", "mobile", "collegeName", "department", "password"];
  validateNoUnexpectedFields(body, allowed, errors);
  const pick = partial ? optionalString : requiredString;
  const value = {
    name: pick(body, "name", "Name", errors, 2, 50, NAME_REGEX),
    email: partial ? optionalEmail(body, "email", errors) : requiredEmail(body, "email", errors),
    mobile: pick(body, "mobile", "Mobile number", errors, 10, 10, MOBILE_REGEX),
    collegeName: pick(body, "collegeName", "College name", errors, 2, 100, SAFE_TEXT_REGEX),
    department: pick(body, "department", "Department", errors, 2, 80, SAFE_TEXT_REGEX),
    password: partial ? optionalPassword(body, "password", "Password", errors) : requiredPassword(body, "password", "Password", errors),
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateAdminProfile = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["name", "email", "mobile", "collegeName", "department"], errors);
  const value = {
    name: optionalString(body, "name", "Name", errors, 2, 50, NAME_REGEX),
    email: optionalEmail(body, "email", errors),
    mobile: optionalString(body, "mobile", "Mobile number", errors, 10, 10, MOBILE_REGEX),
    collegeName: optionalString(body, "collegeName", "College name", errors, 2, 100, SAFE_TEXT_REGEX),
    department: optionalString(body, "department", "Department", errors, 2, 80, SAFE_TEXT_REGEX),
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateStudent = (body, partial = false) => {
  const errors = {};
  const allowed = ["name", "rollNumber", "email", "mobile", "semester", "password", "status"];
  validateNoUnexpectedFields(body, allowed, errors);
  const pick = partial ? optionalString : requiredString;
  const value = {
    name: pick(body, "name", "Name", errors, 2, 50, NAME_REGEX),
    rollNumber: pick(body, "rollNumber", "Roll number", errors, 2, 30, ROLL_REGEX),
    email: partial ? optionalEmail(body, "email", errors) : requiredEmail(body, "email", errors),
    mobile: pick(body, "mobile", "Mobile number", errors, 10, 10, MOBILE_REGEX),
    semester: partial
      ? optionalInteger(body, "semester", "Semester", errors, 1, 12)
      : requiredInteger(body, "semester", "Semester", errors, 1, 12),
    password: partial ? optionalPassword(body, "password", "Password", errors) : requiredPassword(body, "password", "Password", errors),
    status: partial ? optionalEnum(body, "status", "Status", STUDENT_STATUSES, errors) : undefined,
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateStudentProfile = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["email", "mobile"], errors);
  const value = {
    email: optionalEmail(body, "email", errors),
    mobile: optionalString(body, "mobile", "Mobile number", errors, 10, 10, MOBILE_REGEX),
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateTask = (body, partial = false) => {
  const errors = {};
  const allowed = ["title", "category", "description", "priority", "dueDate", "status"];
  validateNoUnexpectedFields(body, allowed, errors);
  const pick = partial ? optionalString : requiredString;
  const value = {
    title: pick(body, "title", "Task title", errors, 3, 100, SAFE_TEXT_REGEX),
    category: pick(body, "category", "Category", errors, 2, 50, SAFE_TEXT_REGEX),
    description: pick(body, "description", "Description", errors, 10, 1000, SAFE_TEXT_REGEX),
    priority: partial
      ? optionalEnum(body, "priority", "Priority", PRIORITIES, errors)
      : requiredEnum({ ...body, priority: body.priority || "Medium" }, "priority", "Priority", PRIORITIES, errors),
    dueDate: partial
      ? optionalFutureDate(body, "dueDate", "Due date", errors)
      : requiredFutureDate(body, "dueDate", "Due date", errors),
    status: partial ? optionalEnum(body, "status", "Status", TASK_STATUSES, errors) : undefined,
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateMilestones = (milestones, errors, partial = false) => {
  if (milestones === undefined) return undefined;
  if (!Array.isArray(milestones) || milestones.length > 20) {
    errors.milestones = "Milestones must be an array with no more than 20 items";
    return undefined;
  }
  return milestones.map((milestone, index) => {
    if (!isPlainObject(milestone)) {
      errors[`milestones.${index}`] = "Milestone must be an object";
      return {};
    }
    const itemErrors = {};
    validateNoUnexpectedFields(milestone, ["_id", "title", "description", "dueDate", "status"], itemErrors);
    const value = {
      _id: optionalObjectId(milestone, "_id", "Milestone ID", itemErrors),
      title: requiredString(milestone, "title", "Milestone title", itemErrors, 3, 100, SAFE_TEXT_REGEX),
      description: requiredString(milestone, "description", "Milestone description", itemErrors, 10, 1000, SAFE_TEXT_REGEX),
      dueDate: requiredFutureDate(milestone, "dueDate", "Milestone due date", itemErrors),
      status: partial
        ? optionalEnum(
            { ...milestone, status: normalizeProjectAssignmentStatus(milestone.status) },
            "status",
            "Milestone status",
            PROJECT_ASSIGNMENT_STATUSES,
            itemErrors
          )
        : undefined,
    };
    Object.entries(itemErrors).forEach(([key, message]) => {
      errors[`milestones.${index}.${key}`] = message;
    });
    Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
    return value;
  });
};

const validateProject = (body, partial = false) => {
  const errors = {};
  const allowed = ["title", "description", "category", "priority", "dueDate", "status", "teamSize", "milestones"];
  validateNoUnexpectedFields(body, allowed, errors);
  const pick = partial ? optionalString : requiredString;
  const value = {
    title: pick(body, "title", "Project title", errors, 3, 120, SAFE_TEXT_REGEX),
    description: pick(body, "description", "Description", errors, 10, 1500, SAFE_TEXT_REGEX),
    category: pick(body, "category", "Category", errors, 2, 50, SAFE_TEXT_REGEX),
    priority: partial
      ? optionalEnum(body, "priority", "Priority", PRIORITIES, errors)
      : requiredEnum({ ...body, priority: body.priority || "Medium" }, "priority", "Priority", PRIORITIES, errors),
    dueDate: partial
      ? optionalFutureDate(body, "dueDate", "Due date", errors)
      : requiredFutureDate(body, "dueDate", "Due date", errors),
    status: partial ? optionalEnum(body, "status", "Status", TASK_STATUSES, errors) : undefined,
    teamSize: partial
      ? optionalInteger(body, "teamSize", "Team size", errors, 1, 10)
      : optionalInteger({ teamSize: body.teamSize || 1 }, "teamSize", "Team size", errors, 1, 10),
    milestones: validateMilestones(body.milestones, errors, partial),
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validateAssignment = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["student", "task"], errors);
  return {
    errors,
    value: {
      student: requiredObjectId(body, "student", "Student", errors),
      task: requiredObjectId(body, "task", "Task", errors),
    },
  };
};

const validateProjectAssignment = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["project", "student"], errors);
  return {
    errors,
    value: {
      project: requiredObjectId(body, "project", "Project", errors),
      student: requiredObjectId(body, "student", "Student", errors),
    },
  };
};

const validateAssignmentStatus = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["status", "reviewComment"], errors);
  const normalizedBody = {
    ...body,
    status: normalizeAssignmentStatus(body.status),
  };
  return {
    errors,
    value: {
      status: requiredEnum(normalizedBody, "status", "Status", ASSIGNMENT_STATUSES, errors),
      reviewComment: optionalString(normalizedBody, "reviewComment", "Review comment", errors, 2, 1000, SAFE_TEXT_REGEX),
    },
  };
};

const validateReview = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["status", "reviewComment"], errors);
  const normalizedBody = {
    ...body,
    status: normalizeSubmissionReviewStatus(body.status),
  };
  return {
    errors,
    value: {
      status: requiredEnum(normalizedBody, "status", "Status", SUBMISSION_REVIEW_STATUSES, errors),
      reviewComment: optionalString(normalizedBody, "reviewComment", "Review comment", errors, 2, 1000, SAFE_TEXT_REGEX),
    },
  };
};

const validateCommentOnly = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["studentComment", "milestoneId"], errors);
  const value = {
    studentComment: optionalString(body, "studentComment", "Comment", errors, 1, 1000, SAFE_TEXT_REGEX),
    milestoneId: body.milestoneId
      ? requiredObjectId(body, "milestoneId", "Milestone", errors)
      : undefined,
  };
  Object.keys(value).forEach((key) => value[key] === undefined && delete value[key]);
  return { errors, value };
};

const validatePasswordChange = (body) => {
  const errors = {};
  validateNoUnexpectedFields(body, ["currentPassword", "newPassword"], errors);
  const currentPassword =
    typeof body.currentPassword === "string" && body.currentPassword.length > 0
      ? body.currentPassword
      : undefined;
  if (!currentPassword) errors.currentPassword = "Current password is required";
  const newPassword = requiredPassword(body, "newPassword", "New password", errors);
  return { errors, value: { currentPassword, newPassword } };
};

module.exports = {
  NAME_REGEX,
  MOBILE_REGEX,
  EMAIL_REGEX,
  ROLL_REGEX,
  PASSWORD_REGEX,
  SAFE_TEXT_REGEX,
  PRIORITIES,
  TASK_STATUSES,
  STUDENT_STATUSES,
  ASSIGNMENT_STATUSES,
  PROJECT_ASSIGNMENT_STATUSES,
  SUBMISSION_REVIEW_STATUSES,
  normalizeAssignmentStatus,
  normalizeProjectAssignmentStatus,
  normalizeSubmissionReviewStatus,
  sanitizeString,
  normalizeEmail,
  escapeRegex,
  isObjectId,
  hasUnsafeMongoKey,
  validateAdmin,
  validateAdminProfile,
  validateLogin,
  validateStudentLogin,
  validateStudent,
  validateStudentProfile,
  validateTask,
  validateProject,
  validateAssignment,
  validateProjectAssignment,
  validateAssignmentStatus,
  validateReview,
  validateCommentOnly,
  validatePasswordChange,
};
