const express = require("express");
const {
  assignTask,
  getAssignments,
  getAssignmentById,
  deleteAssignment,
  getStudentAssignments,
  submitAssignment,
  resubmitAssignment,
  updateAssignmentStatus,
} = require("../controllers/assignmentController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  validateBody,
  validateObjectIdParam,
} = require("../middleware/validationMiddleware");
const {
  validateAssignment,
  validateAssignmentStatus,
  validateCommentOnly,
} = require("../utils/validation");

const router = express.Router();

// Protect all assignment routes with authentication
router.use(protect);

// Admin-only routes for assigning, listing all, and deleting
router.post("/", authorize("admin"), validateBody(validateAssignment), assignTask);
router.get("/", authorize("admin"), getAssignments);
router.delete("/:id", authorize("admin"), validateObjectIdParam("id"), deleteAssignment);

// Shared routes accessible by both admins and students
router.get(
  "/student/:studentId",
  authorize("admin", "student"),
  validateObjectIdParam("studentId"),
  getStudentAssignments
);
router.get("/:id", authorize("admin", "student"), validateObjectIdParam("id"), getAssignmentById);
router.put(
  "/:id/status",
  authorize("admin", "student"),
  validateObjectIdParam("id"),
  validateBody(validateAssignmentStatus),
  updateAssignmentStatus
);
router.post(
  "/:id/submit",
  authorize("student"),
  validateObjectIdParam("id"),
  upload.array("files", 3),
  validateBody(validateCommentOnly, { partial: true }),
  submitAssignment
);
router.post(
  "/:id/resubmit",
  authorize("student"),
  validateObjectIdParam("id"),
  upload.array("files", 3),
  validateBody(validateCommentOnly, { partial: true }),
  resubmitAssignment
);

module.exports = router;
