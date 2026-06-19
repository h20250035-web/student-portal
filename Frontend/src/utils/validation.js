export const NAME_REGEX = /^[A-Za-z ]+$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const ROLL_REGEX = /^[A-Za-z0-9]+$/;
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
export const SAFE_TEXT_REGEX = /^[A-Za-z0-9 .,!?()_\-/:&]+$/;
export const PRIORITIES = ["Low", "Medium", "High"];
export const TASK_STATUSES = ["Pending", "In Progress", "Completed"];
export const STUDENT_STATUSES = ["active", "inactive"];

export const trimPayload = (payload) =>
  Object.fromEntries(
    Object.entries(payload).map(([key, value]) => [
      key,
      typeof value === "string" ? value.trim() : value,
    ])
  );

const requiredString = (value, label, min, max, pattern) => {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed) return `${label} is required`;
  if (trimmed.length < min || trimmed.length > max) {
    return `${label} must be between ${min} and ${max} characters`;
  }
  if (pattern && !pattern.test(trimmed)) return `${label} contains invalid characters`;
  return "";
};

const futureDate = (value, label) => {
  if (!value) return `${label} is required`;
  const selected = new Date(value);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (Number.isNaN(selected.getTime())) return `${label} must be a valid date`;
  if (selected < today) return `${label} cannot be in the past`;
  return "";
};

export const validatePassword = (value, label = "Password") => {
  if (!value) return `${label} is required`;
  if (!PASSWORD_REGEX.test(value)) {
    return `${label} must include uppercase, lowercase, number, and special character`;
  }
  return "";
};

export const validateStudentForm = (data, { edit = false } = {}) => {
  const errors = {};
  errors.name = requiredString(data.name, "Name", 2, 50, NAME_REGEX);
  errors.rollNumber = requiredString(data.rollNumber, "Roll number", 2, 30, ROLL_REGEX);
  errors.email = requiredString(data.email, "Email", 5, 254);
  if (!errors.email && !EMAIL_REGEX.test(data.email.trim())) errors.email = "Email must be valid";
  errors.mobile = requiredString(data.mobile, "Mobile number", 10, 10, MOBILE_REGEX);
  const semester = Number(data.semester);
  if (!Number.isInteger(semester) || semester < 1 || semester > 12) {
    errors.semester = "Semester must be an integer between 1 and 12";
  } else {
    errors.semester = "";
  }
  errors.status = edit && !STUDENT_STATUSES.includes(data.status) ? "Invalid account status" : "";
  errors.password = edit && !data.password ? "" : validatePassword(data.password);
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

export const validateAdminForm = (data) => {
  const errors = {};
  errors.name = requiredString(data.name, "Name", 2, 50, NAME_REGEX);
  errors.email = requiredString(data.email, "Email", 5, 254);
  if (!errors.email && !EMAIL_REGEX.test(data.email.trim())) errors.email = "Email must be valid";
  errors.mobile = requiredString(data.mobile, "Mobile number", 10, 10, MOBILE_REGEX);
  errors.collegeName = requiredString(data.collegeName, "College name", 2, 100, SAFE_TEXT_REGEX);
  errors.department = requiredString(data.department, "Department", 2, 80, SAFE_TEXT_REGEX);
  errors.password = validatePassword(data.password);
  errors.confirmPassword = data.confirmPassword !== data.password ? "Passwords do not match" : "";
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

export const validateTaskForm = (data, { edit = false } = {}) => {
  const errors = {};
  errors.title = requiredString(data.title, "Task title", 3, 100, SAFE_TEXT_REGEX);
  errors.category = requiredString(data.category, "Category", 2, 50, SAFE_TEXT_REGEX);
  errors.description = requiredString(data.description, "Description", 10, 1000, SAFE_TEXT_REGEX);
  errors.dueDate = futureDate(data.dueDate, "Due date");
  errors.priority = PRIORITIES.includes(data.priority) ? "" : "Invalid priority";
  errors.status = edit && !TASK_STATUSES.includes(data.status) ? "Invalid status" : "";
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};

export const validateProjectForm = (data, milestones = [], { edit = false } = {}) => {
  const errors = {};
  errors.title = requiredString(data.title, "Project title", 3, 120, SAFE_TEXT_REGEX);
  errors.category = requiredString(data.category, "Category", 2, 50, SAFE_TEXT_REGEX);
  errors.description = requiredString(data.description, "Description", 10, 1500, SAFE_TEXT_REGEX);
  errors.dueDate = futureDate(data.dueDate, "Due date");
  errors.priority = PRIORITIES.includes(data.priority) ? "" : "Invalid priority";
  errors.status = edit && data.status && !TASK_STATUSES.includes(data.status) ? "Invalid status" : "";
  const teamSize = Number(data.teamSize || 1);
  errors.teamSize = Number.isInteger(teamSize) && teamSize >= 1 && teamSize <= 10 ? "" : "Team size must be between 1 and 10";

  milestones.forEach((milestone, index) => {
    const prefix = `milestones.${index}`;
    const title = requiredString(milestone.title, "Milestone title", 3, 100, SAFE_TEXT_REGEX);
    const description = requiredString(milestone.description, "Milestone description", 10, 1000, SAFE_TEXT_REGEX);
    const dueDate = futureDate(milestone.dueDate, "Milestone due date");
    if (title) errors[`${prefix}.title`] = title;
    if (description) errors[`${prefix}.description`] = description;
    if (dueDate) errors[`${prefix}.dueDate`] = dueDate;
  });

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
};
