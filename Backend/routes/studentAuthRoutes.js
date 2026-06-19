const express = require("express");
const {
  studentLogin,
  registerStudent,
  getStudentProfile,
  studentUpdateProfile,
  studentChangePassword,
} = require("../controllers/studentAuthController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { validateBody } = require("../middleware/validationMiddleware");
const {
  validateStudent,
  validateStudentProfile,
  validateStudentLogin,
  validatePasswordChange,
} = require("../utils/validation");

const router = express.Router();

// Public Routes
router.post("/login", validateBody(validateStudentLogin), studentLogin);
router.post("/register", validateBody(validateStudent), registerStudent);

// Protected Routes (Student only)
router.get(
  "/profile",
  protect,
  authorize("student"),
  getStudentProfile
);
router.put(
  "/profile",
  protect,
  authorize("student"),
  validateBody(validateStudentProfile),
  studentUpdateProfile
);
router.put(
  "/change-password",
  protect,
  authorize("student"),
  validateBody(validatePasswordChange),
  studentChangePassword
);

module.exports = router;
