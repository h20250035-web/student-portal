const express = require("express");
const {
  submitMilestone,
  reviewMilestone,
  getProjectReviews,
  getStudentProjects,
  getStudentProjectDetails,
  getStudentProjectStats,
} = require("../controllers/projectSubmissionController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
  validateBody,
  validateObjectIdParam,
} = require("../middleware/validationMiddleware");
const {
  validateCommentOnly,
  validateReview,
} = require("../utils/validation");

const router = express.Router();

router.use(protect);

// Student project views
router.get("/student/stats", authorize("student"), getStudentProjectStats);
router.get("/student/my-projects", authorize("student"), getStudentProjects);
router.get("/student/my-projects/:id", authorize("student"), validateObjectIdParam("id"), getStudentProjectDetails);

// Milestone submission
router.post("/:projectId/submit", authorize("student"), validateObjectIdParam("projectId"), upload.array("files", 5), validateBody(validateCommentOnly), submitMilestone);

// Admin reviews
router.get("/reviews", authorize("admin"), getProjectReviews);
router.post("/:id/review", authorize("admin"), validateObjectIdParam("id"), validateBody(validateReview), reviewMilestone);

module.exports = router;
