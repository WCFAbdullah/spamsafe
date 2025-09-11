const { User, Role, Permission } = require("../models");
const { Op } = require("sequelize");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

class AuthController {
  // Register new user
  async register(req, res) {
    try {
      const { username, email, password } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({
        where: {
          [Op.or]: [{ email }, { username }],
        },
      });

      if (existingUser) {
        return res.status(400).json({
          error: "User already exists",
          message: "User with this email or username already exists",
        });
      }

      // Create user
      const user = await User.create({
        username,
        email,
        password_hash: password,
      });

      // Assign default user role
      const defaultRole = await Role.findOne({ where: { role_name: "user" } });
      if (defaultRole) {
        await user.addRole(defaultRole);
      }

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "24h",
      });

      // Fetch user with roles and permissions
      const userWithRoles = await User.findByPk(user.id, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: "permissions",
                through: { attributes: [] },
              },
            ],
          },
        ],
      });

      res.status(201).json({
        message: "User registered successfully",
        token,
        user: userWithRoles,
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        error: "Registration failed",
        message: "Internal server error",
      });
    }
  }

  // Login user
  async login(req, res) {
    try {
      const { email, password } = req.body;

      // Find user by email
      const user = await User.findOne({
        where: { email },
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: "permissions",
                through: { attributes: [] },
              },
            ],
          },
        ],
      });

      if (!user) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "Invalid email or password",
        });
      }

      // Check if account is active
      if (user.status !== "Active") {
        return res.status(403).json({
          error: "Account disabled",
          message:
            "Your account has been disabled. Please contact administrator.",
        });
      }

      // Verify password
      const isValidPassword = await user.comparePassword(password);
      if (!isValidPassword) {
        // Increment failed login attempts
        await user.update({
          failed_login_attempts: user.failed_login_attempts + 1,
        });

        // Lock account after 5 failed attempts
        if (user.failed_login_attempts >= 4) {
          await user.update({ status: "Suspended" });
          return res.status(403).json({
            error: "Account locked",
            message: "Account locked due to multiple failed login attempts",
          });
        }

        return res.status(401).json({
          error: "Invalid credentials",
          message: "Invalid email or password",
        });
      }

      // Reset failed login attempts and update last login
      await user.update({
        failed_login_attempts: 0,
        last_login: new Date(),
      });

      // Generate JWT token
      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "24h",
      });

      res.json({
        message: "Login successful",
        token,
        user,
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        error: "Login failed",
        message: "Internal server error",
      });
    }
  }

  // Get user profile
  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.id, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: "permissions",
                through: { attributes: [] },
              },
            ],
          },
        ],
      });

      if (!user) {
        return res.status(404).json({
          error: "User not found",
          message: "User not found",
        });
      }

      res.json(user);
    } catch (error) {
      console.error("Get profile error:", error);
      res.status(500).json({
        error: "Failed to fetch profile",
        message: "Internal server error",
      });
    }
  }

  // Update user profile
  async updateProfile(req, res) {
    try {
      const { username, email } = req.body;

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({
          error: "User not found",
          message: "User not found",
        });
      }

      // Check if email/username is already taken by another user
      if (email || username) {
        const existingUser = await User.findOne({
          where: {
            [Op.or]: [
              email ? { email } : null,
              username ? { username } : null,
            ].filter(Boolean),
            id: { [Op.ne]: req.user.id },
          },
        });

        if (existingUser) {
          return res.status(400).json({
            error: "User already exists",
            message: "User with this email or username already exists",
          });
        }
      }

      // Update user
      await user.update({
        ...(username && { username }),
        ...(email && { email }),
        updated_by: req.user.id,
      });

      // Fetch updated user with roles
      const updatedUser = await User.findByPk(req.user.id, {
        include: [
          {
            model: Role,
            as: "roles",
            through: { attributes: [] },
            include: [
              {
                model: Permission,
                as: "permissions",
                through: { attributes: [] },
              },
            ],
          },
        ],
      });

      res.json({
        message: "Profile updated successfully",
        user: updatedUser,
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({
        error: "Failed to update profile",
        message: "Internal server error",
      });
    }
  }

  // Change password
  async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;

      const user = await User.findByPk(req.user.id);
      if (!user) {
        return res.status(404).json({
          error: "User not found",
          message: "User not found",
        });
      }

      // Verify current password
      const isValidPassword = await user.comparePassword(currentPassword);
      if (!isValidPassword) {
        return res.status(400).json({
          error: "Invalid password",
          message: "Current password is incorrect",
        });
      }

      // Update password
      await user.update({
        password_hash: newPassword,
        updated_by: req.user.id,
      });

      res.json({
        message: "Password changed successfully",
      });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({
        error: "Failed to change password",
        message: "Internal server error",
      });
    }
  }

  // Forgot password
  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user) {
        // Don't reveal if user exists or not
        return res.json({
          message:
            "If an account with that email exists, a password reset link has been sent",
        });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString("hex");
      const resetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await user.update({
        password_reset_token: resetToken,
        password_reset_expiry: resetExpiry,
      });

      // TODO: Send email with reset link
      // For now, just return the token (in production, send via email)
      res.json({
        message: "Password reset link sent to your email",
        resetToken, // Remove this in production
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({
        error: "Failed to process password reset",
        message: "Internal server error",
      });
    }
  }

  // Reset password
  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;

      const user = await User.findOne({
        where: {
          password_reset_token: token,
          password_reset_expiry: {
            [Op.gt]: new Date(),
          },
        },
      });

      if (!user) {
        return res.status(400).json({
          error: "Invalid or expired token",
          message: "Password reset token is invalid or has expired",
        });
      }

      // Update password and clear reset token
      await user.update({
        password_hash: newPassword,
        password_reset_token: null,
        password_reset_expiry: null,
        updated_by: user.id,
      });

      res.json({
        message: "Password reset successfully",
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({
        error: "Failed to reset password",
        message: "Internal server error",
      });
    }
  }

  // Logout
  async logout(req, res) {
    try {
      // In a stateless JWT system, logout is handled client-side
      // You could implement a blacklist for tokens if needed
      res.json({
        message: "Logged out successfully",
      });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({
        error: "Logout failed",
        message: "Internal server error",
      });
    }
  }
}

module.exports = new AuthController();
