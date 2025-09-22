const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const authController = require("../controllers/authController");

const router = express.Router();

// Register new user
router.post("/register", authController.register);

// Login user
router.post("/login", authController.login);

// Get user profile
router.get("/profile", authenticateToken, authController.getProfile);

// Update user profile
router.put("/profile", authenticateToken, authController.updateProfile);

// Change password
router.put(
  "/change-password",
  authenticateToken,
  authController.changePassword
);

// Forgot password
router.post("/forgot-password", authController.forgotPassword);

// Reset password
router.post("/reset-password", authController.resetPassword);

// Logout
router.post("/logout", authenticateToken, authController.logout);

module.exports = router;
