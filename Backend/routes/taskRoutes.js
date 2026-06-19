const express = require("express");
const {
  addTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  validateBody,
  validateObjectIdParam,
} = require("../middleware/validationMiddleware");
const { validateTask } = require("../utils/validation");

const router = express.Router();

// Protect all task endpoints with authentication
router.use(protect);

// Get Tasks (Accessible to both Admin and Student roles)
router.get("/", getTasks);

// Get Task By ID (Accessible to both Admin and Student roles)
router.get("/:id", validateObjectIdParam("id"), getTaskById);

// Admin-only management endpoints
router.post("/", authorize("admin"), validateBody(validateTask), addTask);
router.put("/:id", authorize("admin"), validateObjectIdParam("id"), validateBody(validateTask, { partial: true }), updateTask);
router.delete("/:id", authorize("admin"), validateObjectIdParam("id"), deleteTask);

module.exports = router;
