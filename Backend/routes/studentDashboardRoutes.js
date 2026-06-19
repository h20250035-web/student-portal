const express = require("express");
const { getStudentDashboard } = require("../controllers/studentDashboardController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

const router = express.Router();

router.get("/overview", protect, authorize("student"), getStudentDashboard);

module.exports = router;
