const express = require("express");
const {
  registerUser,
  loginUser,
  getProfile,
  updateProfile,
  changePassword,
} = require("../controllers/authController");
const protect = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const { validateBody } = require("../middleware/validationMiddleware");
const {
  validateAdmin,
  validateAdminProfile,
  validateLogin,
  validatePasswordChange,
} = require("../utils/validation");

const router = express.Router();

// Public Routes
router.post("/register", validateBody(validateAdmin), registerUser);
router.post("/login", validateBody(validateLogin), loginUser);

// Protected Admin Routes
router.get("/profile", protect, authorize("admin"), getProfile);
router.put("/profile", protect, authorize("admin"), validateBody(validateAdminProfile), updateProfile);
router.put(
  "/change-password",
  protect,
  authorize("admin"),
  validateBody(validatePasswordChange),
  changePassword
);

module.exports = router;
