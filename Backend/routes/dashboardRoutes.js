const express = require("express");
const { getDashboardStats } = require("../controllers/dashboardController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

// Get stats — admin only (M-5 fix: students cannot access global system stats)
router.get("/stats", protect, authorize("admin"), getDashboardStats);

module.exports = router;

