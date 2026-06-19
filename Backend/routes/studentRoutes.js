const express = require("express");
const {
  addStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateBody,
  validateObjectIdParam,
} = require("../middleware/validationMiddleware");
const { validateStudent } = require("../utils/validation");

const router = express.Router();

// Restrict all student routes to authenticated Admin users
router.use(protect);
router.use(authorize("admin"));

// Add Student
router.post("/", validateBody(validateStudent), addStudent);

// Get All Students (Supports search, pagination, and filters)
router.get("/", getStudents);

// Get Student By ID
router.get("/:id", validateObjectIdParam("id"), getStudentById);

// Update Student
router.put("/:id", validateObjectIdParam("id"), validateBody(validateStudent, { partial: true }), updateStudent);

// Delete Student
router.delete("/:id", validateObjectIdParam("id"), deleteStudent);

module.exports = router;
