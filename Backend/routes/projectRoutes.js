const express = require("express");
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  assignProject,
  getProjectAssignments,
  deleteProjectAssignment,
  getAdminProjectStats,
} = require("../controllers/projectController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateBody,
  validateObjectIdParam,
} = require("../middleware/validationMiddleware");
const {
  validateProject,
  validateProjectAssignment,
} = require("../utils/validation");

const router = express.Router();

router.use(protect);

router.post("/", authorize("admin"), validateBody(validateProject), createProject);
router.get("/", authorize("admin"), getProjects);
router.get("/stats", authorize("admin"), getAdminProjectStats);
router.get("/assignments", authorize("admin"), getProjectAssignments);
router.post("/assign", authorize("admin"), validateBody(validateProjectAssignment), assignProject);
router.delete("/assignments/:id", authorize("admin"), validateObjectIdParam("id"), deleteProjectAssignment);

router.get("/:id", validateObjectIdParam("id"), getProjectById);
router.put("/:id", authorize("admin"), validateObjectIdParam("id"), validateBody(validateProject, { partial: true }), updateProject);
router.delete("/:id", authorize("admin"), validateObjectIdParam("id"), deleteProject);

module.exports = router;
